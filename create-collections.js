const fs = require("node:fs");
const path = require("node:path");
const { MongoClient } = require("mongodb");

function readLocalEnv() {
  const file = path.join(__dirname, ".env.local");
  if (!fs.existsSync(file)) return {};
  return Object.fromEntries(
    fs.readFileSync(file, "utf8")
      .split(/\r?\n/)
      .filter((line) => /^\s*[^#=]+\s*=/.test(line))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index).trim(), line.slice(index + 1).trim().replace(/^['"]|['"]$/g, "")];
      })
  );
}

async function main() {
  const localEnv = readLocalEnv();
  const uri = process.env.MONGODB_URI || localEnv.MONGODB_URI || "mongodb://127.0.0.1:27017";
  const dbName = process.env.MONGODB_DB || localEnv.MONGODB_DB || "aether_gallery";
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });

  try {
    await client.connect();
    const db = client.db(dbName);
    const collectionInfo = await db.listCollections({}, { nameOnly: true }).toArray();
    const existing = new Set(collectionInfo.map((item) => item.name));

    for (const name of ["products", "orders", "settings"]) {
      if (!existing.has(name)) {
        await db.createCollection(name);
        console.log(`Created collection: ${name}`);
      } else {
        console.log(`Already exists: ${name}`);
      }
    }

    await db.collection("products").createIndex({ active: 1, createdAt: -1 });
    await db.collection("orders").createIndex({ createdAt: -1 });
    await db.collection("orders").createIndex({ status: 1, createdAt: -1 });
    console.log(`Collections and indexes ready in database: ${dbName}`);
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(`MongoDB connection failed: ${error.message}`);
  process.exitCode = 1;
});
