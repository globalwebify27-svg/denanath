import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function uploadToCloudinary(filePath, publicId) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "general";
  const sigStr = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(sigStr).digest("hex");

  const ext = path.extname(filePath).toLowerCase();
  const mime =
    ext === ".png"
      ? "image/png"
      : ext === ".webp"
      ? "image/webp"
      : ext === ".gif"
      ? "image/gif"
      : "image/jpeg";

  const form = new FormData();
  const blob = new Blob([fs.readFileSync(filePath)], { type: mime });
  form.append("file", blob, path.basename(filePath));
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
  if (!res.ok) throw new Error(`Cloudinary error for ${filePath}: ${JSON.stringify(data)}`);
  return data.secure_url;
}

async function main() {
  const settings = await prisma.siteSetting.findMany();
  const uploadPaths = new Set();

  for (const s of settings) {
    const ms = [...(s.value || "").matchAll(/\/uploads\/[a-zA-Z0-9._-]+/g)];
    for (const m of ms) {
      if (m[0] === "/uploads/migrated" || m[0] === "/uploads/associates") continue;
      const full = path.join(process.cwd(), "public", m[0]);
      if (fs.existsSync(full)) uploadPaths.add(m[0]);
    }
  }

  console.log(`Found ${uploadPaths.size} unique local /uploads/ files to migrate.`);

  const urlMap = new Map();
  let count = 0;
  for (const relPath of uploadPaths) {
    const full = path.join(process.cwd(), "public", relPath);
    const base = path.basename(relPath, path.extname(relPath));
    const uniqueId = `migrated-${base}-${Date.now()}-${count}`;
    const cloudUrl = await uploadToCloudinary(full, uniqueId);
    urlMap.set(relPath, cloudUrl);
    count++;
    if (count % 10 === 0 || count === uploadPaths.size) {
      console.log(`Uploaded ${count}/${uploadPaths.size}`);
    }
  }

  let updatedSettings = 0;
  for (const s of settings) {
    let val = s.value;
    let changed = false;
    for (const [relPath, cloudUrl] of urlMap.entries()) {
      if (val.includes(relPath)) {
        val = val.split(relPath).join(cloudUrl);
        changed = true;
      }
    }
    if (changed) {
      await prisma.siteSetting.update({
        where: { key: s.key },
        data: { value: val },
      });
      updatedSettings++;
      console.log(`Updated SiteSetting: ${s.key}`);
    }
  }

  console.log(`Migration complete. Updated ${updatedSettings} SiteSetting rows.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
