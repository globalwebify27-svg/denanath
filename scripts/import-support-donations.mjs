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

function parseSimpleDonorTable(tableHtml) {
  const trs = [...(tableHtml || "").matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
  const donors = [];
  for (const m of trs) {
    const cells = [...m[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) =>
      cleanCell(c[1])
    );
    if (cells.length >= 2 && /^\d+$/.test(cells[0]) && cells[1]) {
      donors.push(cells[1]);
    }
  }
  return donors;
}

function parseIndividualDonorsTable(tableHtml) {
  const trs = [...(tableHtml || "").matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
  const result = {
    individualDonorsMoreThan1Cr: [],
    individualDonors50to1Cr: [],
    individualDonors1to25: [],
    individualDonorsUpto1: [],
  };

  let currentKey = null;
  for (const m of trs) {
    const cells = [...m[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) =>
      cleanCell(c[1])
    );
    if (cells.length >= 2 && /^\d+$/.test(cells[0]) && cells[1]) {
      if (currentKey) result[currentKey].push(cells[1]);
      continue;
    }
    const label = cells.filter(Boolean).join(" ").toLowerCase();
    if (label.includes("more than 1 crore")) currentKey = "individualDonorsMoreThan1Cr";
    else if (label.includes("50 lakh to 1 crore")) currentKey = "individualDonors50to1Cr";
    else if (label.includes("1 lakh to 25 lakh")) currentKey = "individualDonors1to25";
    else if (label.includes("upto rs.1 lakh") || label.includes("upto rs. 1 lakh"))
      currentKey = "individualDonorsUpto1";
  }
  return result;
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
    if (!stmt.includes("N'SupportHospitalDonations'")) continue;
    const fields = parseSqlValues(stmt);
    if (fields[1] === "SupportHospitalDonations") {
      const id = Number(fields[0]) || 0;
      if (id > bestId) {
        bestId = id;
        bestRow = fields;
      }
    }
  }

  if (!bestRow) {
    throw new Error("Could not find SupportHospitalDonations row in cms_pagelist SQL");
  }

  const html = (bestRow[8] || "").replace(/<!--[\s\S]*?-->/g, "");
  const tables = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)].map((m) => m[1]);
  if (tables.length < 3) {
    throw new Error(`Expected 3 donor tables, found ${tables.length}`);
  }

  const institutionalDonors = parseSimpleDonorTable(tables[0]);
  const donationInKind = parseSimpleDonorTable(tables[1]);
  const individual = parseIndividualDonorsTable(tables[2]);

  console.log(`Found SupportHospitalDonations page_list_id=${bestId}:`);
  console.log({
    institutionalDonors: institutionalDonors.length,
    donationInKind: donationInKind.length,
    individualDonorsMoreThan1Cr: individual.individualDonorsMoreThan1Cr.length,
    individualDonors50to1Cr: individual.individualDonors50to1Cr.length,
    individualDonors1to25: individual.individualDonors1to25.length,
    individualDonorsUpto1: individual.individualDonorsUpto1.length,
  });

  const existing = await prisma.siteSetting.findUnique({
    where: { key: "page_support_donations" },
  });
  const pageData = existing?.value ? JSON.parse(existing.value) : {};

  pageData.institutionalDonors = institutionalDonors;
  pageData.donationInKind = donationInKind;
  pageData.individualDonorsMoreThan1Cr = individual.individualDonorsMoreThan1Cr;
  pageData.individualDonors50to1Cr = individual.individualDonors50to1Cr;
  pageData.individualDonors1to25 = individual.individualDonors1to25;
  pageData.individualDonorsUpto1 = individual.individualDonorsUpto1;

  await prisma.siteSetting.upsert({
    where: { key: "page_support_donations" },
    update: { value: JSON.stringify(pageData) },
    create: { key: "page_support_donations", value: JSON.stringify(pageData) },
  });

  console.log("Updated page_support_donations successfully.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
