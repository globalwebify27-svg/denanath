import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function parseSqlValues(stmt) {
  const idx = stmt.indexOf("VALUES (");
  if (idx === -1) return [];
  let i = idx + 8;
  const fields = [];
  while (i < stmt.length) {
    while (i < stmt.length && /[\s,]/.test(stmt[i])) i++;
    if (stmt[i] === ")" || i >= stmt.length) break;
    if (stmt[i] === "N" && stmt[i + 1] === "'") {
      i += 2;
      let val = "";
      while (i < stmt.length) {
        if (stmt[i] === "'" && stmt[i + 1] === "'") {
          val += "'";
          i += 2;
        } else if (stmt[i] === "'") {
          i++;
          break;
        } else {
          val += stmt[i++];
        }
      }
      fields.push(val);
    } else if (stmt[i] === "'") {
      i++;
      let val = "";
      while (i < stmt.length) {
        if (stmt[i] === "'" && stmt[i + 1] === "'") {
          val += "'";
          i += 2;
        } else if (stmt[i] === "'") {
          i++;
          break;
        } else {
          val += stmt[i++];
        }
      }
      fields.push(val);
    } else {
      let val = "";
      let depth = 0;
      while (i < stmt.length && (depth > 0 || (stmt[i] !== "," && stmt[i] !== ")"))) {
        if (stmt[i] === "(") depth++;
        else if (stmt[i] === ")") depth--;
        val += stmt[i++];
      }
      fields.push(val.trim());
    }
  }
  return fields;
}

function decodeEntities(str) {
  return (str || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function stripTags(html) {
  return decodeEntities((html || "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function extractField(body, labels) {
  const pattern = labels.join("|");
  const re = new RegExp(
    `<strong>\\s*(?:${pattern})\\s*:?\\s*<\\/strong>([\\s\\S]*?)(?=<strong>|<\\/p>|<a\\b[^>]*job-apply|<h3|$)`,
    "i"
  );
  const m = body.match(re);
  return m ? stripTags(m[1]) : "";
}

function extractDescription(body) {
  const m = body.match(
    /<strong>\s*Job Description\s*:?\s*<\/strong>([\s\S]*?)(?=<a\b[^>]*job-apply|<h3|$)/i
  );
  if (!m) return "";
  let html = m[1]
    .replace(/^(\s*<\/p>\s*)+/i, "")
    .replace(/<p>\s*<\/p>/gi, "")
    .trim();
  // Clean trailing empty <p> or stray opening <p> before Apply button
  html = html
    .replace(/<p>\s*(&nbsp;|\s)*<\/p>\s*$/i, "")
    .replace(/<p>\s*$/i, "")
    .trim();
  return html;
}

function parseJobsFromHtml(rawHtml) {
  const html = (rawHtml || "").replace(/<!--[\s\S]*?-->/g, "");
  const parts = html.split(/<h3[^>]*>/i).slice(1);
  const jobs = [];

  for (const part of parts) {
    const mTitle = part.match(/^([\s\S]*?)<\/h3>/i);
    if (!mTitle) continue;
    const rawHeading = stripTags(mTitle[1]);
    if (!/^\d+\)/.test(rawHeading)) continue;

    const title = rawHeading.replace(/^\d+\)\s*/, "").replace(/\s*:\s*$/, "").trim();
    const body = part.slice(mTitle[0].length);

    const designation = extractField(body, ["Designation"]);
    const qualification = extractField(body, ["Qualification"]);
    const experience = extractField(body, ["Experience"]);
    const requirement = extractField(body, ["Requirement"]);
    const preference = extractField(body, ["Preference"]);
    const duty = extractField(body, ["Duty"]);
    const duration = extractField(body, ["Duration of contract", "Duration"]);
    const description = extractDescription(body);

    const job = { title };
    if (designation) job.designation = designation;
    if (qualification) job.qualification = qualification;
    if (experience) job.experience = experience;
    if (requirement) job.requirement = requirement;
    if (preference) job.preference = preference;
    if (description) job.description = description;
    if (duty) job.duty = duty;
    if (duration) job.duration = duration;

    jobs.push(job);
  }
  return jobs;
}

async function main() {
  const sqlPath =
    process.argv[2] ||
    path.join(process.cwd(), "dmhospital_cms-MsSQL-157.20.211.14/dbo.cms_pagelist.Table.sql");

  if (!fs.existsSync(sqlPath)) {
    throw new Error(`SQL file not found: ${sqlPath}`);
  }

  const content = fs.readFileSync(sqlPath, "utf16le");
  const inserts = content.split(/^INSERT \[dbo\]\.\[cms_pagelist\] /m).slice(1);

  let bestRow = null;
  let bestId = -1;
  for (const stmt of inserts) {
    if (!stmt.includes("N'DMH_careers'")) continue;
    const fields = parseSqlValues(stmt);
    if (fields[1] === "DMH_careers") {
      const id = Number(fields[0]) || 0;
      if (id > bestId) {
        bestId = id;
        bestRow = fields;
      }
    }
  }

  if (!bestRow) {
    throw new Error("Could not find DMH_careers row in cms_pagelist SQL");
  }

  const jobs = parseJobsFromHtml(bestRow[8]);
  console.log(`Found DMH_careers page_list_id=${bestId}, parsed ${jobs.length} active jobs.`);

  if (jobs.length === 0) {
    throw new Error("Parsed 0 jobs — aborting update to avoid wiping page_careers.");
  }

  const existing = await prisma.siteSetting.findUnique({ where: { key: "page_careers" } });
  const pageData = existing?.value ? JSON.parse(existing.value) : {};
  const previousCount = Array.isArray(pageData.jobs) ? pageData.jobs.length : 0;

  pageData.jobs = jobs;

  await prisma.siteSetting.upsert({
    where: { key: "page_careers" },
    update: { value: JSON.stringify(pageData) },
    create: { key: "page_careers", value: JSON.stringify(pageData) },
  });

  console.log(`Updated page_careers.jobs: ${previousCount} -> ${jobs.length} jobs.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
