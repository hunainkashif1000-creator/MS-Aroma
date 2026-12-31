import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { getBagName } from "@/lib/site-settings";
import { sendOrderNotification } from "@/lib/order-notification";

export async function POST(request) {
  const body = await request.json();
  const customer = { name: String(body.name || "").trim(), email: String(body.email || "").trim(), phone: String(body.phone || "").trim(), address: String(body.address || "").trim() };
  if (!customer.name || !customer.phone || !customer.address || !Array.isArray(body.items) || !body.items.length) return NextResponse.json({ error: "Please complete your checkout details." }, { status: 400 });
  const db = await getDb();
  const bagName = getBagName(await db.collection("settings").findOne({ _id: "site" }) || {});
  const ids = body.items.map((item) => String(item.id));
  if (new Set(ids).size !== ids.length || ids.length > 20 || ids.some((id) => !ObjectId.isValid(id))) return NextResponse.json({ error: `Please review your ${bagName} and try again.` }, { status: 400 });
  const products = await db.collection("products").find({ _id: { $in: ids.map((id) => ObjectId.isValid(id) ? new ObjectId(id) : null).filter(Boolean) }, active: { $ne: false } }).toArray();
  const requested = new Map(body.items.map((item) => [String(item.id), Math.max(1, Math.min(20, Number(item.quantity) || 1))]));
  if (products.length !== ids.length) return NextResponse.json({ error: `Some items are no longer available. Please refresh your ${bagName}.` }, { status: 400 });
  const items = products.map((product) => ({ productId: product._id, name: product.name, price: product.price, quantity: requested.get(product._id.toString()) }));
  if (items.some((item) => item.quantity > products.find((p) => p._id.equals(item.productId)).stock)) return NextResponse.json({ error: `An item has insufficient stock. Please update your ${bagName}.` }, { status: 400 });
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const reserved = [];
  for (const item of items) {
    const reservation = await db.collection("products").updateOne({ _id: item.productId, stock: { $gte: item.quantity }, active: { $ne: false } }, { $inc: { stock: -item.quantity } });
    if (!reservation.modifiedCount) {
      await Promise.all(reserved.map((prior) => db.collection("products").updateOne({ _id: prior.productId }, { $inc: { stock: prior.quantity } })));
      return NextResponse.json({ error: `An item just sold out. Please refresh your ${bagName}.` }, { status: 409 });
    }
    reserved.push(item);
  }
  let result;
  try {
    result = await db.collection("orders").insertOne({ customer, items, total, status: "New", paymentMethod: "Cash on delivery", createdAt: new Date() });
  } catch (error) {
    await Promise.all(reserved.map((item) => db.collection("products").updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } })));
    throw error;
  }
  let emailNotificationSent = false;
  try {
    emailNotificationSent = await sendOrderNotification({ orderId: result.insertedId.toString(), customer, items, total });
  } catch (error) {
    console.error("Order was saved, but its email notification could not be sent:", error?.message || "Email request failed");
  }
  return NextResponse.json({ ok: true, orderId: result.insertedId.toString(), emailNotificationSent }, { status: 201 });
}
