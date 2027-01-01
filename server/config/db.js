import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGO_URI;

if (!uri) {
    throw new Error("MONGO_URI is missing in .env file");
}

const mongoClient = new MongoClient(uri);

let db;

async function connectDB() {
    try {
        await mongoClient.connect();

        db = mongoClient.db("reimbursement_ai");

        await db.command({ ping: 1 });

        console.log("MongoDB Atlas Connected Successfully!");

        // Create indexes
        await db.collection("expenses").createIndex({
            employeeId: 1
        });

        await db.collection("expenses").createIndex({
            reimbursementStatus: 1
        });

        await db.collection("expensePolicyChunks").createIndex({
            policyId: 1
        });

        console.log("Database indexes created successfully!");

        return db;

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        throw error;
    }
}

function getDB() {
    if (!db) {
        throw new Error("Database is not connected yet!");
    }

    return db;
}

export { connectDB, getDB, mongoClient };