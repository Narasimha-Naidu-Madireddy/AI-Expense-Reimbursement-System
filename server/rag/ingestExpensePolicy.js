import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { connectDB, getDB, mongoClient } from "../config/db.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const policyPath = path.join(
    __dirname,
    "../data/expense-policy.txt"
);

const policyText = fs.readFileSync(policyPath, "utf-8");

const POLICY_ID = "company-expense-policy-v1";

function splitPolicyIntoChunks(text) {
    const sections = text
        .split(/(?=\d+\.\s)/)
        .map(section => section.trim())
        .filter(section => section.length > 0);

    return sections.map((section, index) => ({
        chunkIndex: index,
        content: section
    }));
}

async function ingestExpensePolicy() {
    try {
        console.log("Reading expense policy...");

        const chunks = splitPolicyIntoChunks(policyText);

        console.log(`Total policy chunks: ${chunks.length}`);

        const apiKey = process.env.GEMINI_API_KEY?.trim();

        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is missing in .env");
        }

        const embeddings = new GoogleGenerativeAIEmbeddings({
            apiKey,
            model: "gemini-embedding-001"
        });

        console.log("Generating Gemini embeddings...");

        const vectors = await embeddings.embedDocuments(
            chunks.map(chunk => chunk.content)
        );

        console.log("Embeddings generated successfully!");

        // Connect to MongoDB
        await connectDB();

        const db = getDB();

        const collection = db.collection("expensePolicyChunks");

        console.log("Connected to MongoDB!");

        // Prepare documents for MongoDB
        const documents = chunks.map((chunk, index) => ({
            policyId: POLICY_ID,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content,
            embedding: vectors[index],
            embeddingModel: "gemini-embedding-001",
            createdAt: new Date()
        }));

        // Remove previous version to avoid duplicate chunks
        await collection.deleteMany({
            policyId: POLICY_ID
        });

        // Store new chunks and embeddings
        const result = await collection.insertMany(documents);

        console.log(
            `${result.insertedCount} policy chunks stored successfully!`
        );

        console.log("Policy ingestion completed successfully!");

    } catch (error) {
        console.error("Policy Ingestion Error:", error.message);

    } finally {
        await mongoClient.close();
    }
}

ingestExpensePolicy();