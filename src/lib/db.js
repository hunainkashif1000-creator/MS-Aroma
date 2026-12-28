import { MongoClient } from "mongodb";

let clientPromise;

export async function getDb() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not configured");
  if (!clientPromise) {
    if (process.env.NODE_ENV === "development") {
      if (!global._mongoClientPromise) global._mongoClientPromise = new MongoClient(process.env.MONGODB_URI).connect();
      clientPromise = global._mongoClientPromise;
    } else clientPromise = new MongoClient(process.env.MONGODB_URI).connect();
  }
  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB || "aether_gallery");
}

export function serialize(value) {
  return JSON.parse(JSON.stringify(value, (_, item) =>
    item && typeof item === "object" && item._bsontype === "ObjectId" ? item.toString() : item
  ));
}
