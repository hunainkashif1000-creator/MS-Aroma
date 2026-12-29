import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { defaultSiteSettings } from "@/lib/site-settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const types = {
  "image/jpeg": { extension: "jpg", limit: 10 * 1024 * 1024 },
  "image/png": { extension: "png", limit: 10 * 1024 * 1024 },
  "image/webp": { extension: "webp", limit: 10 * 1024 * 1024 },
  "image/gif": { extension: "gif", limit: 10 * 1024 * 1024 },
  "video/mp4": { extension: "mp4", limit: 80 * 1024 * 1024 },
  "video/webm": { extension: "webm", limit: 80 * 1024 * 1024 },
};

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let form;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "Choose an image or video to upload." }, { status: 400 }); }
  const file = form.get("file");
  if (!file || typeof file.arrayBuffer !== "function") return NextResponse.json({ error: "Choose an image or video to upload." }, { status: 400 });
  const config = types[file.type];
  if (!config) return NextResponse.json({ error: "Use a JPG, PNG, WebP, GIF, MP4, or WebM file." }, { status: 400 });
  if (file.size < 1 || file.size > config.limit) return NextResponse.json({ error: config.extension === "mp4" || config.extension === "webm" ? "Videos must be 80 MB or smaller." : "Images must be 10 MB or smaller." }, { status: 413 });

  const filename = `${randomUUID()}.${config.extension}`;
  const directory = path.join(process.cwd(), "storage", "banner-uploads");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()), { flag: "wx" });
  const url = `/api/media/${filename}`;
  const db = await getDb();
  await db.collection("settings").updateOne(
    { _id: "site" },
    { $set: { bannerImage: url, updatedAt: new Date() }, $setOnInsert: { siteName: defaultSiteSettings.siteName, heroTitle: defaultSiteSettings.heroTitle, heroText: defaultSiteSettings.heroText, currency: defaultSiteSettings.currency } },
    { upsert: true },
  );
  return NextResponse.json({ ok: true, url });
}
