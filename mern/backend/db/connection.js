import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGO_URI || "mongodb://mongodb:27017";
const databaseName = process.env.MONGO_DB_NAME || "employees";
const client = new MongoClient(mongoUri);

try {
  await client.connect();
  await client.db("admin").command({ ping: 1 });
  console.log("Connected to MongoDB.");
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}

const db = client.db(databaseName);
export default db;
