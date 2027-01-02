import { randomUUID } from "node:crypto";
import { GridFSBucket } from "mongodb";
import { getDb } from "@/lib/db";

export async function saveMedia(file, extension) {
  const db = await getDb();
  const bucket = new GridFSBucket(db, { bucketName: "media" });
  const filename = `${randomUUID()}.${extension}`;
  const upload = bucket.openUploadStream(filename, {
    contentType: file.type,
    metadata: { uploadedAt: new Date() },
  });
  await new Promise((resolve, reject) => {
    upload.once("error", reject);
    upload.once("finish", resolve);
    upload.end(Buffer.from(file.buffer));
  });
  return filename;
}

export async function findMedia(filename) {
  const db = await getDb();
  const bucket = new GridFSBucket(db, { bucketName: "media" });
  const file = await db.collection("media.files").findOne({ filename });
  return file ? { file, stream: bucket.openDownloadStream(file._id) } : null;
}
