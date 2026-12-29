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
    .replace(/\u00a0/g, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function parseCathlabTable(rawHtml) {
  const html = (rawHtml || "").replace(/<!--[\s\S]*?-->/g, "");
  const trs = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
  const rows = [];

  for (const m of trs) {
    const cells = [...m[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) =>
      cleanCell(c[1])
    );
    if (cells.length < 5) continue;
    if (/^sr\.?\s*no\.?$/i.test(cells[0]) || /item description/i.test(cells[1])) continue;
    if (!cells[1]) continue;

    rows.push({
      srNo: cells[0],
      item: cells[1],
      category: cells[2],
      manufacturer: cells[3],
      mrp: cells[4],
    });
  }
  return rows;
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
    if (!stmt.includes("N'Cathlab-Pharmacy-Stent-Price-List'")) continue;
    const fields = parseSqlValues(stmt);
    if (fields[1] === "Cathlab-Pharmacy-Stent-Price-List") {
      const id = Number(fields[0]) || 0;
      if (id > bestId) {
        bestId = id;
        bestRow = fields;
      }
    }
  }

  if (!bestRow) {
    throw new Error("Could not find Cathlab-Pharmacy-Stent-Price-List row in cms_pagelist SQL");
  }

  const tableData = parseCathlabTable(bestRow[8]);
  console.log(`Found Cathlab-Pharmacy-Stent-Price-List page_list_id=${bestId}, parsed ${tableData.length} rows.`);

  if (tableData.length === 0) {
    throw new Error("Parsed 0 rows — aborting update.");
  }

  const existing = await prisma.siteSetting.findUnique({ where: { key: "page_cathlab_pricing" } });
  const pageData = existing?.value ? JSON.parse(existing.value) : {};
  const previousCount = Array.isArray(pageData.tableData) ? pageData.tableData.length : 0;

  pageData.tableData = tableData;

  await prisma.siteSetting.upsert({
    where: { key: "page_cathlab_pricing" },
    update: { value: JSON.stringify(pageData) },
    create: { key: "page_cathlab_pricing", value: JSON.stringify(pageData) },
  });

  console.log(`Updated page_cathlab_pricing.tableData: ${previousCount} -> ${tableData.length} rows.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
