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

function cleanCell(html) {
  return (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function parseCharityRecords(rawHtml) {
  const html = (rawHtml || "").replace(/<!--[\s\S]*?-->/g, "");
  const trs = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
  const records = [];

  for (const m of trs) {
    const cells = [...m[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) =>
      cleanCell(c[1])
    );
    if (cells.length < 3) continue;
    // Skip header row
    if (/^month$/i.test(cells[0]) || /indigent/i.test(cells[1])) continue;
    if (!cells[0]) continue;
    records.push({
      month: cells[0],
      indigent: cells[1],
      weaker: cells[2],
    });
  }
  return records;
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
    if (!stmt.includes("N'CharityDetails'")) continue;
    const fields = parseSqlValues(stmt);
    if (fields[1] === "CharityDetails") {
      const id = Number(fields[0]) || 0;
      if (id > bestId) {
        bestId = id;
        bestRow = fields;
      }
    }
  }

  if (!bestRow) {
    throw new Error("Could not find CharityDetails row in cms_pagelist SQL");
  }

  const records = parseCharityRecords(bestRow[8]);
  console.log(`Found CharityDetails page_list_id=${bestId}, parsed ${records.length} records.`);

  if (records.length === 0) {
    throw new Error("Parsed 0 records — aborting update.");
  }

  const existing = await prisma.siteSetting.findUnique({ where: { key: "page_charity_details" } });
  const pageData = existing?.value ? JSON.parse(existing.value) : {};
  const previousCount = Array.isArray(pageData.records) ? pageData.records.length : 0;

  pageData.records = records;

  await prisma.siteSetting.upsert({
    where: { key: "page_charity_details" },
    update: { value: JSON.stringify(pageData) },
    create: { key: "page_charity_details", value: JSON.stringify(pageData) },
  });

  console.log(`Updated page_charity_details.records: ${previousCount} -> ${records.length} records.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
