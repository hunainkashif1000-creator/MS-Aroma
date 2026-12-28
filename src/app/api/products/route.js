import { NextResponse } from "next/server";
import { getDb, serialize } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const db = await getDb();
  const products = await db.collection("products").find({ active: { $ne: false }, stock: { $gt: 0 } }).sort({ createdAt: -1 }).toArray();
  const settings = await db.collection("settings").findOne({ _id: "site" });
  return NextResponse.json(serialize({ products, currency: settings?.currency || "PKR", siteName: settings?.siteName || "M.S. Aroma" }));
}
