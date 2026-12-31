import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdmin } from "@/lib/auth";
import { getDb, serialize } from "@/lib/db";
import { defaultSiteSettings, getBagName } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  const [products, orders, settings] = await Promise.all([
    db.collection("products").find().sort({ createdAt: -1 }).toArray(),
    db.collection("orders").find().sort({ createdAt: -1 }).limit(100).toArray(),
    db.collection("settings").findOne({ _id: "site" }),
  ]);
  return NextResponse.json(serialize({ products, orders, settings: { ...defaultSiteSettings, ...(settings || {}), bagName: getBagName(settings || {}), shopCategories: Array.isArray(settings?.shopCategories) ? settings.shopCategories : defaultSiteSettings.shopCategories, theme: { ...defaultSiteSettings.theme, ...(settings?.theme || {}) } } }));
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { action, ...data } = await request.json();
  const db = await getDb();
  if (action === "save-settings") {
    const allowed = ["siteName", "heroTitle", "heroText", "bannerImage", "currency", "theme", "announcement", "footerText", "contactPhone", "contactEmail", "contactAddress", "showAnnouncement", "showFooter", "productColumns", "cardStyle", "motion", "logoImage", "faviconImage", "heroEyebrow", "heroButtonText", "heroButtonLink", "bagName", "shopCategories"];
    const settings = Object.fromEntries(allowed.filter((key) => data[key] !== undefined).map((key) => [key, data[key]]));
    if (settings.theme) {
      const themeKeys = ["mode", "paper", "surface", "ink", "muted", "line", "accent", "accentDark", "gradient"];
      settings.theme = Object.fromEntries(themeKeys.filter((key) => typeof settings.theme[key] === "string").map((key) => [key, settings.theme[key].slice(0, 300)]));
    }
    if (settings.productColumns !== undefined) settings.productColumns = Math.max(2, Math.min(5, Math.round(Number(settings.productColumns) || 4)));
    if (settings.cardStyle !== undefined && !["glass", "minimal", "framed"].includes(settings.cardStyle)) settings.cardStyle = "glass";
    if (settings.bagName !== undefined) settings.bagName = String(settings.bagName).trim().slice(0, 24).toLowerCase() || defaultSiteSettings.bagName;
    if (settings.motion !== undefined) settings.motion = Boolean(settings.motion);
    if (settings.shopCategories !== undefined) {
      if (!Array.isArray(settings.shopCategories) || settings.shopCategories.length > 16) return NextResponse.json({ error: "Use up to 16 shop categories." }, { status: 400 });
      settings.shopCategories = settings.shopCategories.filter((category) => category && typeof category === "object").map((category, index) => ({
        id: String(category.id || `category-${index}`).slice(0, 80),
        label: String(category.label || "Collection").trim().slice(0, 40),
        slug: String(category.slug || `category-${index}`).toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").slice(0, 40),
        match: String(category.match || "").trim().slice(0, 120),
        enabled: category.enabled !== false,
      })).filter((category) => category.label && category.slug);
      const slugs = settings.shopCategories.map((category) => category.slug);
      if (new Set(slugs).size !== slugs.length) return NextResponse.json({ error: "Each shop category needs a unique URL key." }, { status: 400 });
    }
    settings.updatedAt = new Date();
    await db.collection("settings").updateOne({ _id: "site" }, { $set: settings }, { upsert: true });
    return NextResponse.json({ ok: true });
  }
  if (action === "save-product") {
    const product = { name: String(data.name || "").trim(), description: String(data.description || "").trim(), category: String(data.category || "Fragrance").trim(), shopCategoryIds: Array.isArray(data.shopCategoryIds) ? [...new Set(data.shopCategoryIds.map((id) => String(id).slice(0, 80)))].slice(0, 16) : [], image: String(data.image || ""), images: Array.isArray(data.images) ? data.images.map(String).filter(Boolean) : [], price: Number(data.price), stock: Number(data.stock), active: data.active !== false, updatedAt: new Date() };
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
