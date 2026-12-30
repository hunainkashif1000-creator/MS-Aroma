import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const types = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let form;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 }); }
  const file = form.get("file");
  const extension = file && types[file.type];
  if (!extension) return NextResponse.json({ error: "Use a JPG, PNG, WebP, or GIF image." }, { status: 400 });
  if (file.size < 1 || file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Images must be 10 MB or smaller." }, { status: 413 });
  const filename = `${randomUUID()}.${extension}`;
  const directory = path.join(process.cwd(), "storage", "banner-uploads");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()), { flag: "wx" });
  return NextResponse.json({ ok: true, url: `/api/media/${filename}` });
}
