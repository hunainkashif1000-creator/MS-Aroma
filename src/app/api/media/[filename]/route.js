import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const types = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", mp4: "video/mp4", webm: "video/webm" };

export async function GET(_request, { params }) {
  const filename = String(params.filename || "");
  const match = filename.match(/^([a-f0-9-]{36})\.(jpg|png|webp|gif|mp4|webm)$/i);
  if (!match) return new NextResponse("Not found", { status: 404 });
  try {
    const file = await readFile(path.join(process.cwd(), "storage", "banner-uploads", filename));
    return new NextResponse(new Uint8Array(file), { headers: { "Content-Type": types[match[2].toLowerCase()], "Content-Length": String(file.length), "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
