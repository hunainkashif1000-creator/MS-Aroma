import { NextResponse } from "next/server";
import { getDb, serialize } from "@/lib/db";
import { defaultSiteSettings, getBagName } from "@/lib/site-settings";
export const dynamic = "force-dynamic";
export async function GET() {
  const db = await getDb();
  const [products, sales] = await Promise.all([
    db.collection("products").find({ active: { $ne: false }, stock: { $gt: 0 } }).sort({ createdAt: -1 }).toArray(),
    db.collection("orders").aggregate([{ $match: { status: { $ne: "Cancelled" } } }, { $unwind: "$items" }, { $group: { _id: "$items.productId", unitsSold: { $sum: "$items.quantity" } } }]).toArray(),
  ]);
  const sold = new Map(sales.map((item) => [String(item._id), item.unitsSold]));
  const ranked = products.map((product) => ({ ...product, unitsSold: sold.get(String(product._id)) || 0 }));
  const settings = await db.collection("settings").findOne({ _id: "site" });
  return NextResponse.json(serialize({ products: ranked, currency: settings?.currency || "PKR", siteName: settings?.siteName || "M.S. Aroma", productColumns: settings?.productColumns || 4, cardStyle: settings?.cardStyle || "glass", motion: settings?.motion !== false, bagName: getBagName(settings || {}), shopCategories: settings?.shopCategories || defaultSiteSettings.shopCategories }));
}
