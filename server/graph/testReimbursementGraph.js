import dotenv from "dotenv";
import { randomUUID } from "node:crypto";

import {
  createReimbursementGraph
} from "./reimbursementGraph.js";

import {
  connectDB,
  mongoClient
} from "../config/db.js";

dotenv.config();

async function testReimbursementGraph() {
  try {
    console.log("\nConnecting to MongoDB...");
    await connectDB();

    console.log("\nCreating Reimbursement Graph...");
    const graph = await createReimbursementGraph();

    // Unique ID for this workflow execution
    const threadId = randomUUID();

    // Sample employee claim
    const initialState = {
      threadId,

      employeeId: "EMP001",

      receiptText: `
        CITY BUSINESS HOTEL
        12 MG Road, Hyderabad, Telangana
        TAX INVOICE
        Receipt No: CBH-2026-1048
        Date: 28-Dec-2026
        Customer: Narasimha
        Category: Travel / Accommodation
        One night accommodation: 2400
        Breakfast: 350
        TOTAL: 2750
        Payment Mode: UPI
      `,

      claimDetails: {
        expenseCategory: "Travel",
        description: "Official business trip accommodation and breakfast",
        businessPurpose: "Official business trip",
        claimedAmount: 2750,
        expenseDate: "2026-12-28"
      },

      retrievedPolicies: [],
      validationResult: null,
      managerDecision: null,
      reimbursementStatus: "pending"
    };

    console.log("\nStarting Reimbursement Workflow...");

    const result = await graph.invoke(
      initialState,
      {
        configurable: {
          thread_id: threadId
        }
      }
    );

    console.log("\nWorkflow Execution Result:");
    console.log(JSON.stringify(result, null, 2));

    console.log("\nWorkflow Thread ID:", threadId);

    if (result.__interrupt__) {
      console.log("\nSUCCESS: Workflow paused for manager approval!");
    } else {
      console.log("\nWorkflow completed without manager interruption.");
    }

  } catch (error) {
    console.error("\nWorkflow Test Failed:", error);
  } finally {
    await mongoClient.close();
  }
}

testReimbursementGraph();