import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdmin } from "@/lib/auth";
import { getDb, serialize } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  const [products, orders, settings] = await Promise.all([
    db.collection("products").find().sort({ createdAt: -1 }).toArray(),
    db.collection("orders").find().sort({ createdAt: -1 }).limit(100).toArray(),
    db.collection("settings").findOne({ _id: "site" }),
  ]);
  return NextResponse.json(serialize({ products, orders, settings: settings || { siteName: "M.S. Aroma", heroTitle: "A Fragrance for Every Signature.", heroText: "Discover the M.S. Aroma fragrance collection.", bannerImage: "/videos/perfume-launch.mp4", currency: "PKR" } }));
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { action, ...data } = await request.json();
  const db = await getDb();
  if (action === "save-settings") {
    await db.collection("settings").updateOne({ _id: "site" }, { $set: { siteName: data.siteName, heroTitle: data.heroTitle, heroText: data.heroText, bannerImage: data.bannerImage || "", currency: data.currency || "PKR", updatedAt: new Date() } }, { upsert: true });
    return NextResponse.json({ ok: true });
  }
  if (action === "save-product") {
    const product = { name: String(data.name || "").trim(), description: String(data.description || "").trim(), category: String(data.category || "Fragrance").trim(), image: String(data.image || ""), images: Array.isArray(data.images) ? data.images.map(String).filter(Boolean) : [], price: Number(data.price), stock: Number(data.stock), active: data.active !== false, updatedAt: new Date() };
    if (!product.name || !Number.isFinite(product.price) || product.price < 0 || !Number.isInteger(product.stock) || product.stock < 0) return NextResponse.json({ error: "Please check the product name, price, and stock." }, { status: 400 });
    if (data.id) await db.collection("products").updateOne({ _id: new ObjectId(data.id) }, { $set: product });
    else await db.collection("products").insertOne({ ...product, createdAt: new Date() });
    return NextResponse.json({ ok: true });
  }
  if (action === "delete-product") {
    if (!ObjectId.isValid(data.id)) return NextResponse.json({ error: "Invalid product" }, { status: 400 });
    await db.collection("products").deleteOne({ _id: new ObjectId(data.id) });
    return NextResponse.json({ ok: true });
  }
  if (action === "order-status") {
    if (!ObjectId.isValid(data.id)) return NextResponse.json({ error: "Invalid order" }, { status: 400 });
    const allowed = ["New", "Processing", "Shipped", "Completed", "Cancelled"];
    if (!allowed.includes(data.status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    const orderId = new ObjectId(data.id);
    const order = await db.collection("orders").findOne({ _id: orderId });
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (order.status !== data.status && data.status === "Cancelled") {
      await Promise.all(order.items.map((item) => db.collection("products").updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } })));
    } else if (order.status === "Cancelled" && data.status !== "Cancelled") {
      const reserved = [];
      for (const item of order.items) {
        const result = await db.collection("products").updateOne({ _id: item.productId, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } });
        if (!result.modifiedCount) {
          await Promise.all(reserved.map((prior) => db.collection("products").updateOne({ _id: prior.productId }, { $inc: { stock: prior.quantity } })));
          return NextResponse.json({ error: "There is not enough stock to reopen this order. It remains cancelled." }, { status: 409 });
        }
        reserved.push(item);
      }
    }
    await db.collection("orders").updateOne({ _id: orderId }, { $set: { status: data.status, updatedAt: new Date() } });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
