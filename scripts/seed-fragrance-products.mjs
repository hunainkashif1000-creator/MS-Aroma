import { readFileSync } from "node:fs";
import { MongoClient } from "mongodb";

for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const match = line.match(/^\s*([^#=\s]+)\s*=\s*(.*)\s*$/);
  if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
}

const products = [
  {
    name: "Roqan Eau de Parfum (50ml)",
    description: "A smoky, warm fragrance with oud, amber, saffron, and woody notes.",
    image: "/images/roqan-product.jpeg",
    images: ["/images/roqan-lifestyle.jpeg"],
  },
  {
    name: "Dior Sauvage Inspired (50ml)",
    description: "A fresh M.S. Aroma fragrance inspired by the Dior Sauvage scent profile.",
    image: "/images/dior-sauvage.jpeg",
    images: [],
  },
  {
    name: "Marj Eau de Parfum (50ml)",
    description: "M.S. Aroma Marj, presented in a clear glass bottle with a fresh, crisp feel.",
    image: "/images/marj.jpeg",
    images: [],
  },
  {
    name: "Janan Sport (50ml)",
    description: "A sporty M.S. Aroma fragrance for everyday wear.",
    image: "/images/janan-sport.jpeg",
    images: [],
  },
  {
    name: "Victoria's Secret Bombshell Inspired (50ml)",
    description: "A floral, fruity M.S. Aroma fragrance inspired by the Bombshell scent profile.",
    image: "/images/bombshell.jpeg",
    images: [],
  },
].map((product) => ({ ...product, category: "Fragrance", price: 3000, stock: 20, active: true }));

if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI missing in .env.local");
const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "aether_gallery");
  const collection = db.collection("products");
  for (const product of products) {
    const now = new Date();
    await collection.updateOne(
      { name: product.name },
      { $set: { ...product, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  }
  await db.collection("settings").updateOne(
    { _id: "site" },
    { $set: { siteName: "M.S. Aroma", heroTitle: "A Fragrance for Every Signature.", heroText: "Discover the M.S. Aroma collection: distinctive scents, crafted for every day and every occasion.", bannerImage: "/images/fragrance-launch-banner.jpeg", currency: "PKR", updatedAt: new Date() } },
    { upsert: true },
  );
  const saved = await collection.find({ name: { $in: products.map((product) => product.name) } }, { projection: { name: 1, price: 1 } }).toArray();
  console.log(`Saved ${saved.length} fragrance products:`);
  for (const product of saved) console.log(`- ${product.name}: PKR ${product.price.toLocaleString("en-PK")}`);
} finally {
  await client.close();
}
