import crypto from "node:crypto";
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

async function uploadBufferToCloudinary(buffer, filename, mime, publicId) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "general";
  const sigStr = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(sigStr).digest("hex");

  const form = new FormData();
  const blob = new Blob([buffer], { type: mime });
  form.append("file", blob, filename);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("public_id", publicId);
  form.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: "POST",
    body: form,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Cloudinary error: ${JSON.stringify(data)}`);
  return data.secure_url;
}

async function migrateImagesInHtml(html, slugPrefix) {
  const urls = [...new Set([...html.matchAll(/src=["']([^"']+)["']/gi)].map((m) => m[1]))];
  let out = html;
  let idx = 0;
  for (const url of urls) {
    if (!/^https?:\/\//i.test(url)) continue;
    try {
      const resp = await fetch(url);
      const ct = resp.headers.get("content-type") || "image/jpeg";
      if (!resp.ok || !ct.startsWith("image/")) continue;
      const buf = Buffer.from(await resp.arrayBuffer());
      const base = path.basename(url.split("?")[0], path.extname(url.split("?")[0])).replace(/[^a-zA-Z0-9_-]/g, "_");
      const cloudUrl = await uploadBufferToCloudinary(
        buf,
        path.basename(url.split("?")[0]),
        ct.split(";")[0],
        `${slugPrefix}-${base}-${Date.now()}-${idx++}`
      );
      out = out.split(url).join(cloudUrl);
      console.log(`  Uploaded ${url} -> ${cloudUrl}`);
    } catch (e) {
      console.warn(`  Warning: could not migrate ${url}:`, e.message);
    }
  }
  return out;
}

async function main() {
  const sqlPath =
    process.argv[2] ||
    path.join(
      process.cwd(),
      "backup/dmhospital_cms-157.20.211.14-30Dec2026/dbo.cms_pagelist.Table.sql"
    );

  const content = fs.readFileSync(sqlPath, "utf16le");
  const inserts = content.split(/^INSERT \[dbo\]\.\[cms_pagelist\] /m).slice(1);

  const targets = [
    { menu: "ArogyaDarpan", slug: "arogya-darpan", navbarMenu: "General" },
    { menu: "PPBMWorkshop", slug: "ppbm-workshop", navbarMenu: "Academics" },
  ];

  for (const t of targets) {
    let bestRow = null;
    let bestId = -1;
    for (const stmt of inserts) {
      if (!stmt.includes(`N'${t.menu}'`)) continue;
      const fields = parseSqlValues(stmt);
      if (fields[1] === t.menu) {
        const id = Number(fields[0]) || 0;
        if (id > bestId) {
          bestId = id;
          bestRow = fields;
        }
      }
    }
    if (!bestRow) {
      console.log(`Skipped ${t.menu}: not found`);
      continue;
    }

    const title = bestRow[2] || t.menu;
    const contentHtml = await migrateImagesInHtml(bestRow[8] || "", t.slug);
    await prisma.dynamicPage.upsert({
      where: { slug: t.slug },
      update: {
        title,
        navbarMenu: t.navbarMenu,
        content: contentHtml,
        status: true,
        seoMetaTitle: bestRow[3] || title,
        seoKeywords: bestRow[4] || "",
        seoMetaDescription: bestRow[5] || "",
      },
      create: {
        title,
        slug: t.slug,
        navbarMenu: t.navbarMenu,
        content: contentHtml,
        status: true,
        seoMetaTitle: bestRow[3] || title,
        seoKeywords: bestRow[4] || "",
        seoMetaDescription: bestRow[5] || "",
      },
    });
    console.log(`Upserted DynamicPage: /${t.slug} (${title}, page_list_id=${bestId})`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
