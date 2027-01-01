import dotenv from "dotenv";
import { connectDB, mongoClient } from "../config/db.js";
import { retrieveRelevantPolicies } from "./retrieveExpensePolicy.js";

dotenv.config();

async function testRetrieval() {
    try {
        await connectDB();

        const query = `
            Employee submitted an accommodation expense
            of Rs. 2400 for an official business trip.
            Find the applicable reimbursement policies.
        `;

        const results = await retrieveRelevantPolicies(query, 3);

        console.log("\nPolicy Retrieval Test Completed!");
        console.log("Retrieved Policies:", results.length);

    } catch (error) {
        console.error("Test Failed:", error.message);

    } finally {
        await mongoClient.close();
    }
}

testRetrieval();