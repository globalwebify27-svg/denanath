import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const LOCAL_IMG_RE =
  /\/(?:uploads|images)\/[a-zA-Z0-9._()\s\/-]+\.(?:png|jpe?g|webp|gif|svg)/gi;

function getMime(filePathOrUrl) {
  const ext = path.extname(filePathOrUrl.split("?")[0]).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  if (ext === ".svg") return "image/svg+xml";
  return "image/jpeg";
}

async function uploadBufferToCloudinary(buffer, filename, mime, publicId, folder = "general") {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const timestamp = Math.floor(Date.now() / 1000);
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
  if (!res.ok) throw new Error(`Cloudinary error for ${filename}: ${JSON.stringify(data)}`);
  return data.secure_url;
}

async function main() {
  let uploadCount = 0;
  const missingFiles = [];

  // 1. Migrate all SiteSetting local image paths (unique URL per occurrence so no shared paths remain)
  const settings = await prisma.siteSetting.findMany({ orderBy: { key: "asc" } });
  let updatedSettings = 0;

  for (const s of settings) {
    const val = s.value || "";
    const matches = [...val.matchAll(LOCAL_IMG_RE)];
    if (matches.length === 0) continue;

    let newVal = "";
    let lastIndex = 0;
    let changed = false;

    for (const m of matches) {
      const relPath = m[0];
      const fullPath = path.join(process.cwd(), "public", relPath);
      newVal += val.slice(lastIndex, m.index);

      if (fs.existsSync(fullPath)) {
        const base = path
          .basename(relPath, path.extname(relPath))
          .replace(/[^a-zA-Z0-9_-]/g, "_");
        const publicId = `${s.key}-${base}-${Date.now()}-${uploadCount++}`;
        const buf = fs.readFileSync(fullPath);
        const cloudUrl = await uploadBufferToCloudinary(
          buf,
          path.basename(relPath),
          getMime(relPath),
          publicId,
          "general"
        );
        newVal += cloudUrl;
        changed = true;
      } else {
        missingFiles.push({ source: `SiteSetting:${s.key}`, path: relPath });
        newVal += relPath;
      }
      lastIndex = m.index + relPath.length;
    }
    newVal += val.slice(lastIndex);

    if (changed) {
      await prisma.siteSetting.update({
        where: { key: s.key },
        data: { value: newVal },
      });
      updatedSettings++;
      console.log(`Updated SiteSetting: ${s.key} (${matches.length} refs)`);
    }
  }

  // 2. Migrate Doctor table non-HTTP image paths
  const doctors = await prisma.doctor.findMany({ select: { id: true, name: true, image: true } });
  let updatedDoctors = 0;

  for (const d of doctors) {
    if (!d.image || /^https?:\/\//i.test(d.image.trim())) continue;
    const relPath = d.image.trim().startsWith("/") ? d.image.trim() : `/${d.image.trim()}`;
    const fullPath = path.join(process.cwd(), "public", relPath);

    let buf = null;
    let mime = getMime(relPath);
    if (fs.existsSync(fullPath)) {
      buf = fs.readFileSync(fullPath);
    } else {
      // Try fetching from dmhospital.org if it's a legacy /images/... path
      try {
        const remoteUrl = `https://www.dmhospital.org${relPath}`;
        const resp = await fetch(remoteUrl);
        const ct = resp.headers.get("content-type") || "";
        if (resp.ok && ct.startsWith("image/")) {
          buf = Buffer.from(await resp.arrayBuffer());
          mime = ct.split(";")[0];
        }
      } catch {
        // ignore network error
      }
    }

    if (buf) {
      const publicId = `doctor-${d.id}-${Date.now()}-${uploadCount++}`;
      const cloudUrl = await uploadBufferToCloudinary(
        buf,
        path.basename(relPath),
        mime,
        publicId,
        "doctors"
      );
      await prisma.doctor.update({
        where: { id: d.id },
        data: { image: cloudUrl },
      });
      updatedDoctors++;
      console.log(`Updated Doctor #${d.id} (${d.name}) -> ${cloudUrl}`);
    } else {
      missingFiles.push({ source: `Doctor:${d.id} (${d.name})`, path: d.image });
    }
  }

  console.log("\n=== Summary ===");
  console.log(`Uploaded to Cloudinary: ${uploadCount}`);
  console.log(`Updated SiteSetting rows: ${updatedSettings}`);
  console.log(`Updated Doctor rows: ${updatedDoctors}`);
  console.log(`Missing files (not on disk or remote): ${missingFiles.length}`);
  if (missingFiles.length) console.log(missingFiles);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
