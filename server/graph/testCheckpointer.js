import dotenv from "dotenv";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";
import { connectDB, mongoClient } from "../config/db.js";

dotenv.config();

async function testCheckpointer() {
  try {
    console.log("\nConnecting to MongoDB...");

    await connectDB();

    console.log("\nInitializing LangGraph MongoDB Checkpointer...");

    const checkpointer = new MongoDBSaver({
      client: mongoClient,
      dbName: "reimbursement_ai"
    });

    await checkpointer.setup();

    console.log("\nMongoDB Checkpointer initialized successfully!");

    console.log("LangGraph can now persist workflow states.");

  } catch (error) {
    console.error("\nCheckpointer Error:", error);
  } finally {
    await mongoClient.close();
  }
}

testCheckpointer();