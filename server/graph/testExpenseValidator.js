import dotenv from "dotenv";

import {
    connectDB,
    mongoClient
} from "../config/db.js";

import {
    retrieveRelevantPolicies
} from "../rag/retrieveExpensePolicy.js";

import {
    validateExpenseClaim
} from "./expenseValidator.js";

dotenv.config();

async function testExpenseValidator() {
    try {
        await connectDB();

        const receiptText = `
        CITY BUSINESS HOTEL
        12 MG Road, Hyderabad, Telangana
        TAX INVOICE
        Receipt No: CBH-2026-1048
        Date: 28-Dec-2026
        Category: Travel / Accommodation
        One night accommodation: 2400
        Breakfast: 350
        TOTAL: 2750
        Payment Mode: UPI
        `;

        const claimDetails = {
            employeeId: "EMP001",
            expenseCategory: "Travel",
            description: "Official business trip accommodation and breakfast",
            businessPurpose: "Official business trip",
            claimedAmount: 2750,
            expenseDate: "2026-12-28"
        };

        console.log("\nRetrieving relevant policies...");

        const policies = await retrieveRelevantPolicies(
            "Official business trip accommodation and breakfast expenses",
            5
        );

        console.log("\nValidating expense claim...");

        const result = await validateExpenseClaim({
            receiptText,
            retrievedPolicies: policies,
            claimDetails
        });

        console.log("\n========== AI VALIDATION RESULT ==========\n");

        console.log(
            JSON.stringify(result, null, 2)
        );

        console.log("\n==========================================");

    } catch (error) {
        console.error("Test Failed:", error.message);

    } finally {
        await mongoClient.close();
    }
}

testExpenseValidator();