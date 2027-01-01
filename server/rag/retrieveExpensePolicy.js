import dotenv from "dotenv";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { getDB } from "../config/db.js";

dotenv.config();

const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GEMINI_API_KEY,
    model: "gemini-embedding-001"
});

// Calculate cosine similarity
function cosineSimilarity(vectorA, vectorB) {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++) {
        dotProduct += vectorA[i] * vectorB[i];
        magnitudeA += vectorA[i] * vectorA[i];
        magnitudeB += vectorB[i] * vectorB[i];
    }

    if (magnitudeA === 0 || magnitudeB === 0) {
        return 0;
    }

    return dotProduct /
        (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

// Retrieve relevant expense policies
export async function retrieveRelevantPolicies(query, topK = 3) {
    try {
        console.log("Generating query embedding...");

        const queryEmbedding = await embeddings.embedQuery(query);

        const db = getDB();

        const collection = db.collection("expensePolicyChunks");

        const policyDocuments = await collection.find({
            policyId: "company-expense-policy-v1"
        }).toArray();

        if (policyDocuments.length === 0) {
            throw new Error("No expense policies found in MongoDB");
        }

        console.log("Comparing policy embeddings...");

        const results = policyDocuments.map(document => ({
            content: document.content,
            chunkIndex: document.chunkIndex,
            similarity: cosineSimilarity(
                queryEmbedding,
                document.embedding
            )
        }));

        // Sort by highest similarity
        results.sort((a, b) => b.similarity - a.similarity);

        const topResults = results.slice(0, topK);

        console.log("\nRelevant Policies:");

        topResults.forEach((result, index) => {
            console.log(`\nPolicy ${index + 1}`);
            console.log("Chunk:", result.chunkIndex);
            console.log("Similarity:", result.similarity.toFixed(4));
            console.log("Content:", result.content);
        });

        return topResults;

    } catch (error) {
        console.error("Policy Retrieval Error:", error.message);
        throw error;
    }
}