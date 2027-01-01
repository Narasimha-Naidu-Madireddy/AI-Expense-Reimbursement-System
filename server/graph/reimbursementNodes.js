import { retrieveRelevantPolicies } from "../rag/retrieveExpensePolicy.js";
import { validateExpenseClaim } from "./expenseValidator.js";

// NODE 1: Retrieve relevant expense policies using RAG
export async function retrievePoliciesNode(state) {
  console.log("\n--- Retrieving Relevant Expense Policies ---");

  const claimDetails = state.claimDetails || {};

  // Build a search query using the employee's claim details
  const query = `
    Expense Category: ${claimDetails.expenseCategory || ""}
    Description: ${claimDetails.description || ""}
    Business Purpose: ${claimDetails.businessPurpose || ""}
    Claimed Amount: ${claimDetails.claimedAmount || ""}
    Receipt Details: ${state.receiptText || ""}
    Find the relevant company reimbursement policies, limits and conditions.
  `;

  const retrievedPolicies = await retrieveRelevantPolicies(query, 5);

  console.log(`${retrievedPolicies.length} relevant policies retrieved!`);

  return {
    retrievedPolicies
  };
}


// NODE 2: Validate the expense claim using Gemini AI
export async function validateExpenseNode(state) {
  console.log("\n--- Validating Expense Claim Using Gemini AI ---");

  const validationResult = await validateExpenseClaim({
    receiptText: state.receiptText,
    retrievedPolicies: state.retrievedPolicies,
    claimDetails: state.claimDetails || {}
  });

  console.log("Expense claim validation completed!");

  console.log(
    "Overall Status:",
    validationResult.overallStatus
  );

  return {
    validationResult
  };
}