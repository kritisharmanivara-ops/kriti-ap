import { MongoClient } from "mongodb";

let mongoClient = null;

// Default to provided MongoDB Atlas URI when MONGODB_URI is not set in env
const MONGO_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://kritisharmanivara_db_user:IVulr4EwpZXalcJB@kriti.xrvsw8b.mongodb.net/?appName=kriti";
const DB_NAME = "kriti_app";

async function connectToDatabase() {
  if (mongoClient) {
    return mongoClient;
  }

  try {
    mongoClient = new MongoClient(MONGO_URI);
    await mongoClient.connect();
    console.log("✅ Connected to MongoDB");
    return mongoClient;
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    throw error;
  }
}

export async function getDatabase() {
  const client = await connectToDatabase();
  return client.db(DB_NAME);
}

export async function getBundlesCollection() {
  const db = await getDatabase();
  return db.collection("product_bundles");
}

export async function closeDatabaseConnection() {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
    console.log("✅ Disconnected from MongoDB");
  }
}

export default { connectToDatabase, getDatabase, getBundlesCollection, closeDatabaseConnection };
