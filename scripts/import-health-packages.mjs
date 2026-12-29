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

function parsePackagesFromHtml(rawHtml) {
  const html = (rawHtml || "").replace(/<!--[\s\S]*?-->/g, "");
  const pkgBlocks = [
    ...html.matchAll(
      /<div class="sc-column[^"]*">\s*<h3[^>]*>([\s\S]*?)<\/h3>\s*<ul[^>]*>([\s\S]*?)<\/ul>/gi
    ),
  ];

  const packages = [];
  for (const m of pkgBlocks) {
    const name = cleanText(m[1]);
    if (!name) continue;
    const lis = [...m[2].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
    let cost = "";
    let payable = "";
    const tests = [];

    for (const liMatch of lis) {
      const innerHtml = liMatch[1].replace(/\s+/g, " ").trim();
      const plain = cleanText(innerHtml);
      if (!plain) continue; // skip empty &nbsp; spacer <li>s

      const cm = plain.match(/Total Cost\s*\(Rs\.?\)\s*([\d.,]+)/i);
      const pm = plain.match(/Payable Cost\s*\(Rs\.?\s*\)\s*([\d.,]+)/i);
      if (cm) {
        cost = cm[1];
      } else if (pm) {
        payable = pm[1];
      } else {
        tests.push(innerHtml);
      }
    }

    packages.push({ name, cost, payable, tests });
  }
  return packages;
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
    if (!stmt.includes("N'HealthPackages'")) continue;
    const fields = parseSqlValues(stmt);
    if (fields[1] === "HealthPackages") {
      const id = Number(fields[0]) || 0;
      if (id > bestId) {
        bestId = id;
        bestRow = fields;
      }
    }
  }

  if (!bestRow) {
    throw new Error("Could not find HealthPackages row in cms_pagelist SQL");
  }

  const packages = parsePackagesFromHtml(bestRow[8]);
  console.log(`Found HealthPackages page_list_id=${bestId}, parsed ${packages.length} packages.`);
  packages.forEach((pkg, i) =>
    console.log(`  ${i + 1}. ${pkg.name} | cost:${pkg.cost} | payable:${pkg.payable} | tests:${pkg.tests.length}`)
  );

  if (packages.length === 0) {
    throw new Error("Parsed 0 packages — aborting update.");
  }

  const existing = await prisma.siteSetting.findUnique({ where: { key: "page_health_packages" } });
  const pageData = existing?.value ? JSON.parse(existing.value) : {};
  const previousCount = Array.isArray(pageData.packages) ? pageData.packages.length : 0;

  pageData.packages = packages;

  await prisma.siteSetting.upsert({
    where: { key: "page_health_packages" },
    update: { value: JSON.stringify(pageData) },
    create: { key: "page_health_packages", value: JSON.stringify(pageData) },
  });

  console.log(`Updated page_health_packages.packages: ${previousCount} -> ${packages.length} packages.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
