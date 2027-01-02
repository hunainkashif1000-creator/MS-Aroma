import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { findMedia } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const types = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", mp4: "video/mp4", webm: "video/webm" };

export async function GET(_request, { params }) {
  const filename = String(params.filename || "");
  const match = filename.match(/^([a-f0-9-]{36})\.(jpg|png|webp|gif|mp4|webm)$/i);
  if (!match) return new NextResponse("Not found", { status: 404 });
  try {
    const media = await findMedia(filename);
    if (!media) return new NextResponse("Not found", { status: 404 });
    return new NextResponse(Readable.toWeb(media.stream), {
      headers: {
        "Content-Type": types[match[2].toLowerCase()],
        "Content-Length": String(media.file.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Media storage is unavailable", { status: 503 });
  }
}
