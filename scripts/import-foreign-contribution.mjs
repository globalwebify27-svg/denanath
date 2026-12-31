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

function cleanText(html) {
  return (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u00a0/g, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function parseQuartersFromHtml(rawHtml) {
  const html = (rawHtml || "").replace(/<!--[\s\S]*?-->/g, "");
  const parts = html.split(/<h3[^>]*>/i).slice(1);
  const quarters = [];

  parts.forEach((part, idx) => {
    const mTitle = part.match(/^([\s\S]*?)<\/h3>/i);
    if (!mTitle) return;
    const quarterTitle = cleanText(mTitle[1]);
    if (!/quarter\s*:/i.test(quarterTitle)) return;

    const body = part.slice(mTitle[0].length);
    const trs = [...body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
    const donations = [];

    for (const m of trs) {
      const cells = [...m[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) =>
        cleanText(c[1])
      );
      if (cells.length < 4) continue;
      if (/name and full address/i.test(cells[0]) || /^sr\.?\s*no/i.test(cells[0])) continue;
      if (!cells[0] && !cells[1]) continue;

      donations.push({
        name: cells[0],
        inr: cells[1],
        date: cells[2],
        purpose: cells[3],
      });
    }

    let emptyMessage = "";
    if (donations.length === 0) {
      emptyMessage = cleanText(body);
    }

    quarters.push({
      id: Date.now() + idx / 1000,
      quarter: quarterTitle,
      emptyMessage,
      donations,
    });
  });

  return quarters;
}

async function main() {
  const defaultNew = path.join(
    process.cwd(),
    "backup/dmhospital_cms-157.20.211.14-30Dec2026/dbo.cms_pagelist.Table.sql"
  );
  const defaultOld = path.join(
    process.cwd(),
    "dmhospital_cms-MsSQL-157.20.211.14/dbo.cms_pagelist.Table.sql"
  );
  const sqlPath = process.argv[2] || (fs.existsSync(defaultNew) ? defaultNew : defaultOld);

  if (!fs.existsSync(sqlPath)) {
    throw new Error(`SQL file not found: ${sqlPath}`);
  }

  const content = fs.readFileSync(sqlPath, "utf16le");
  const inserts = content.split(/^INSERT \[dbo\]\.\[cms_pagelist\] /m).slice(1);

  let bestRow = null;
  let bestId = -1;
  for (const stmt of inserts) {
    if (!stmt.includes("N'ForeignContribution'")) continue;
    const fields = parseSqlValues(stmt);
    if (fields[1] === "ForeignContribution") {
      const id = Number(fields[0]) || 0;
      if (id > bestId) {
        bestId = id;
        bestRow = fields;
      }
    }
  }

  if (!bestRow) {
    throw new Error("Could not find ForeignContribution row in cms_pagelist SQL");
  }

  const quarters = parseQuartersFromHtml(bestRow[8]);
  console.log(`Found ForeignContribution page_list_id=${bestId}, parsed ${quarters.length} quarters.`);

  if (quarters.length === 0) {
    throw new Error("Parsed 0 quarters — aborting update.");
  }

  const existing = await prisma.siteSetting.findUnique({
    where: { key: "page_foreign_contribution" },
  });
  const pageData = existing?.value ? JSON.parse(existing.value) : {};
  const previousCount = Array.isArray(pageData.quarters) ? pageData.quarters.length : 0;

  pageData.quarters = quarters;

  await prisma.siteSetting.upsert({
    where: { key: "page_foreign_contribution" },
    update: { value: JSON.stringify(pageData) },
    create: { key: "page_foreign_contribution", value: JSON.stringify(pageData) },
  });

  console.log(`Updated page_foreign_contribution.quarters: ${previousCount} -> ${quarters.length} quarters.`);
  console.log("First 2 quarters:", quarters.slice(0, 2).map((q) => `${q.quarter} (${q.donations.length} donations)`));
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
