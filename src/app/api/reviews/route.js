import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb, serialize } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const id = new URL(request.url).searchParams.get("productId") || "";
  if (!ObjectId.isValid(id)) return NextResponse.json({ reviews: [] });
  const reviews = await getDb().collection("reviews").find({ productId: new ObjectId(id) }).sort({ createdAt: -1 }).limit(50).toArray();
  return NextResponse.json({ reviews: serialize(reviews) });
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Please complete your review." }, { status: 400 }); }
  const productId = String(body.productId || ""); const name = String(body.name || "").trim().slice(0, 80); const text = String(body.text || "").trim().slice(0, 1200); const rating = Number(body.rating);
  if (!ObjectId.isValid(productId) || !name || text.length < 8 || !Number.isInteger(rating) || rating < 1 || rating > 5) return NextResponse.json({ error: "Please add your name, a rating, and a review of at least 8 characters." }, { status: 400 });
  const db = await getDb();
  const product = await db.collection("products").findOne({ _id: new ObjectId(productId), active: { $ne: false } }, { projection: { _id: 1 } });
  if (!product) return NextResponse.json({ error: "This fragrance is not available." }, { status: 404 });
  const result = await db.collection("reviews").insertOne({ productId: product._id, name, text, rating, createdAt: new Date() });
  return NextResponse.json({ ok: true, review: serialize({ _id: result.insertedId, productId: product._id, name, text, rating, createdAt: new Date() }) }, { status: 201 });
}
