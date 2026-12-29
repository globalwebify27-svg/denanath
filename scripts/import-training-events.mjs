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
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(?:div|p|li)>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u00a0/g, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function htmlToLines(html) {
  const lines = (html || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:div|p|li)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u00a0/g, " ")
    .replace(/&amp;/gi, "&")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return lines;
}

function parseTrainingEvents(rawHtml) {
  const html = (rawHtml || "").replace(/<!--[\s\S]*?-->/g, "");
  const trs = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
  const events = [];

  for (const m of trs) {
    const cells = [...m[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => c[1]);
    if (cells.length < 3) continue;

    const firstCellText = cleanText(cells[0]);
    if (/^topic$/i.test(firstCellText)) continue;

    const topicLines = htmlToLines(cells[0]);
    const speakerLines = htmlToLines(cells[2]);

    // Extract first line(s) before "Training organizer" as topic, move organizer lines into details
    const orgIdx = topicLines.findIndex((l) => /^training organizer/i.test(l));
    let topic = "";
    let extraTopicDetails = [];
    if (orgIdx > 0) {
      topic = topicLines.slice(0, orgIdx).join(" ");
      extraTopicDetails = topicLines.slice(orgIdx);
    } else {
      topic = firstCellText;
    }

    const date = cleanText(cells[1]);
    const detailLines = [...extraTopicDetails, ...speakerLines];
    const details = detailLines.map((l) => `<p>${l}</p>`).join("<br>");

    if (!topic) continue;
    events.push({ topic, date, details });
  }
  return events;
}

function generateHTML(eventsList, description) {
  const cardsHtml = (eventsList || [])
    .map(
      (event) => `
      <div class="group bg-white border border-slate-200 rounded-xl p-5 md:p-6 mb-4 shadow-sm hover:border-red-400 hover:shadow-[0_4px_20px_rgba(248,113,113,0.3)] hover:-translate-y-1 transition-all duration-300">
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-3">
          <h3 class=" md:text-base font-bold text-[#002b5c] group-hover:text-[#007a87] transition-colors duration-300 flex-1 leading-snug">${event.topic}</h3>
          <div class="shrink-0">
            <span class="inline-block px-4 py-2 rounded-lg bg-teal-50 text-[#007a87] text-[14px] font-bold ">
              ${event.date}
            </span>
          </div>
        </div>
        <div class="text-[14px] text-slate-600 leading-relaxed font-medium">
          ${event.details}
        </div>
      </div>
    `
    )
    .join("");

  return `
      <div class="space-y-6">
        <p class="text-[15px] text-slate-600 leading-relaxed">
          ${description || ""}
        </p>
        
        <div class="flex flex-col relative z-10">
          ${cardsHtml}
        </div>
      </div>
    `;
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
    if (!stmt.includes("N'training-event'")) continue;
    const fields = parseSqlValues(stmt);
    if (fields[1] === "training-event") {
      const id = Number(fields[0]) || 0;
      if (id > bestId) {
        bestId = id;
        bestRow = fields;
      }
    }
  }

  if (!bestRow) {
    throw new Error("Could not find training-event row in cms_pagelist SQL");
  }

  const events = parseTrainingEvents(bestRow[8]);
  console.log(`Found training-event page_list_id=${bestId}, parsed ${events.length} events.`);

  if (events.length === 0) {
    throw new Error("Parsed 0 events — aborting update.");
  }

  // 1. Update page_research_training_events (used by /training-events and admin)
  const existingResearch = await prisma.siteSetting.findUnique({
    where: { key: "page_research_training_events" },
  });
  const researchData = existingResearch?.value ? JSON.parse(existingResearch.value) : {};
  const prevResearchCount = Array.isArray(researchData.events) ? researchData.events.length : 0;
  researchData.events = events;
  researchData.content = generateHTML(events, researchData.description);

  await prisma.siteSetting.upsert({
    where: { key: "page_research_training_events" },
    update: { value: JSON.stringify(researchData) },
    create: { key: "page_research_training_events", value: JSON.stringify(researchData) },
  });

  // 2. Update page_training_events (used by siteSearchCatalog)
  const existingSimple = await prisma.siteSetting.findUnique({
    where: { key: "page_training_events" },
  });
  const simpleData = existingSimple?.value ? JSON.parse(existingSimple.value) : {};
  const prevSimpleCount = Array.isArray(simpleData.events) ? simpleData.events.length : 0;
  simpleData.events = events;

  await prisma.siteSetting.upsert({
    where: { key: "page_training_events" },
    update: { value: JSON.stringify(simpleData) },
    create: { key: "page_training_events", value: JSON.stringify(simpleData) },
  });

  console.log(`Updated page_research_training_events.events: ${prevResearchCount} -> ${events.length}`);
  console.log(`Updated page_training_events.events: ${prevSimpleCount} -> ${events.length}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
