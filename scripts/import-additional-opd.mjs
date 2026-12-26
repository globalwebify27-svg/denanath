import { PrismaClient } from "@prisma/client";
import fs from "fs";

const prisma = new PrismaClient();
const DRY_RUN = process.argv.includes("--dry-run");

function parseBackupData(sql) {
  const lines = sql.split(/\r?\n/);
  const profiles = new Map(); // id -> { id, dr_code, dr_name }
  const additionalRows = [];

  let mode = null;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith("insert  into `doctor_opd_timings`")) {
      mode = "timings";
      continue;
    }
    if (line.startsWith("insert  into `doctor_profiles`")) {
      mode = "profiles";
      continue;
    }
    if (line.startsWith("/*") || line.startsWith("CREATE") || line.startsWith("DROP")) {
      mode = null;
      continue;
    }

    if (mode === "profiles" && line.startsWith("(")) {
      const m = line.match(/^\((\d+),([^,]+),([^,]+),/);
      if (m) {
        profiles.set(Number(m[1]), {
          id: Number(m[1]),
          dr_code: m[2].replace(/^'|'$/g, "").trim(),
          dr_name: m[3].replace(/^'|'$/g, "").trim(),
        });
      }
    }

    if (mode === "timings" && line.startsWith("(") && /,N,1\)[,;]?$/.test(line)) {
      const body = line.replace(/^\(/, "").replace(/,N,1\)[,;]?$/, "");
      const c1 = body.indexOf(",");
      const c2 = body.indexOf(",", c1 + 1);
      const c3 = body.indexOf(",", c2 + 1);
      const lastComma = body.lastIndexOf(",");
      if (c1 === -1 || c2 === -1 || c3 === -1 || lastComma <= c3) {
        console.warn("Could not parse timing line:", line);
        continue;
      }

      const doctor_id = Number(body.slice(c1 + 1, c2).trim());
      const rawBranch = body.slice(c2 + 1, c3).trim();
      const branch = rawBranch.replace(/^\d+\s*-\s*/, "").trim();
      const day = body.slice(c3 + 1, lastComma).trim();
      const time = body.slice(lastComma + 1).trim();

      additionalRows.push({ doctor_id, branch, day, time });
    }
  }

  return { profiles, additionalRows };
}

function normalizeName(name) {
  return String(name || "")
    .toUpperCase()
    .replace(/^DR\.?\s+/i, "")
    .replace(/[^A-Z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function main() {
  const sql = fs.readFileSync("Backup-dmhospital_cms-157_20_211_14.sql", "utf8");
  const { profiles, additionalRows } = parseBackupData(sql);
  console.log(`Parsed ${profiles.size} doctor_profiles and ${additionalRows.length} additional OPD rows.`);

  const dbDoctors = await prisma.doctor.findMany({
    select: { id: true, dmhDoctorId: true, name: true },
  });

  const byDmhId = new Map();
  const byName = new Map();
  for (const d of dbDoctors) {
    if (d.dmhDoctorId) byDmhId.set(String(d.dmhDoctorId).trim(), d);
    byName.set(normalizeName(d.name), d);
  }

  const grouped = new Map(); // dbDoctor.id -> { doc, items: [] }
  const unmatched = [];

  for (const row of additionalRows) {
    const prof = profiles.get(row.doctor_id);
    if (!prof) {
      unmatched.push({ row, reason: "No doctor_profile for doctor_id " + row.doctor_id });
      continue;
    }

    let matched = byDmhId.get(prof.dr_code) || byName.get(normalizeName(prof.dr_name));
    if (!matched) {
      // Try matching reversed first/last name
      const parts = normalizeName(prof.dr_name).split(" ");
      if (parts.length >= 2) {
        const rev = [parts[parts.length - 1], ...parts.slice(0, -1)].join(" ");
        matched = byName.get(rev);
      }
    }

    if (!matched) {
      unmatched.push({ row, prof, reason: "No matching Doctor in DB" });
      continue;
    }

    if (!grouped.has(matched.id)) {
      grouped.set(matched.id, { doc: matched, items: [] });
    }
    grouped.get(matched.id).items.push({
      branch: row.branch,
      day: row.day,
      time: row.time,
    });
  }

  console.log(`Matched ${grouped.size} doctors (${additionalRows.length - unmatched.length} rows). Unmatched: ${unmatched.length}`);
  if (unmatched.length > 0) {
    console.log("Unmatched details:", JSON.stringify(unmatched, null, 2));
  }

  if (DRY_RUN) {
    for (const { doc, items } of Array.from(grouped.values()).slice(0, 5)) {
      console.log(`Sample: ${doc.id} (${doc.name}) ->`, JSON.stringify(items));
    }
    return;
  }

  for (const { doc, items } of grouped.values()) {
    await prisma.doctor.update({
      where: { id: doc.id },
      data: { additionalOpd: JSON.stringify(items) },
    });
  }
  console.log(`Successfully updated additionalOpd for ${grouped.size} doctors!`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
