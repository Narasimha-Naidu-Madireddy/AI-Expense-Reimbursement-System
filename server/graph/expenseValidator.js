import dotenv from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";

dotenv.config();

// Step 1: Define the expected AI response structure
const ExpenseValidationSchema = z.object({
    overallStatus: z.enum([
        "eligible",
        "ineligible",
        "requires_manager_approval",
        "needs_information"
    ]),

    totalClaimAmount: z.number(),

    summary: z.string(),

    expenses: z.array(
        z.object({
            category: z.string(),
            amount: z.number(),
            policyLimit: z.number().nullable(),
            eligible: z.boolean(),
            reason: z.string()
        })
    ),

    managerApprovalRequired: z.boolean(),

    policyViolations: z.array(z.string()),

    missingInformation: z.array(z.string())
});

// Step 2: Initialize Gemini
const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY?.trim(),
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"
});

// Step 3: Validate employee expense claim
export async function validateExpenseClaim({
    receiptText,
    retrievedPolicies,
    claimDetails = {}
}) {
    try {
        if (!receiptText || !receiptText.trim()) {
            throw new Error("Receipt text is required");
        }

        if (!retrievedPolicies || retrievedPolicies.length === 0) {
            throw new Error("Relevant expense policies are required");
        }

        const policyContext = retrievedPolicies
            .map((policy, index) =>
                `Policy ${index + 1}:\n${policy.content}`
            )
            .join("\n\n");

        const prompt = `
You are an AI Expense Reimbursement Validator.

Your task is to evaluate employee reimbursement claims
using the provided receipt information and company policies.

EMPLOYEE CLAIM DETAILS:
${JSON.stringify(claimDetails, null, 2)}

EXTRACTED RECEIPT TEXT:
${receiptText}

RETRIEVED COMPANY POLICIES:
${policyContext}

VALIDATION RULES:

1. Extract individual expense categories and amounts.
2. Compare each expense against its applicable policy.
3. Check whether a valid receipt is available.
4. Check whether the expense is related to official business.
5. Identify expenses exceeding policy limits.
6. Alcoholic beverages are not eligible.
7. Office supply claims require manager approval.
8. Expenses exceeding applicable limits require manager approval.
9. Do not assume missing information is true.
10. If essential information is missing, use needs_information.
11. If a claim violates a policy, identify the violation.
12. Evaluate each expense separately.
13. Do not automatically approve a claim requiring manager approval.
14. Do not invent receipt details or policy rules.

OVERALL STATUS:

- eligible: All expenses satisfy applicable policies.
- ineligible: One or more expenses violate a policy.
- requires_manager_approval: The claim requires manager authorization.
- needs_information: Essential information is missing.

IMPORTANT:
Return ONLY valid JSON.
Do not include Markdown code fences.
Follow this exact structure:

{
  "overallStatus": "eligible",
  "totalClaimAmount": 0,
  "summary": "Explanation",
  "expenses": [
    {
      "category": "Accommodation",
      "amount": 0,
      "policyLimit": 5000,
      "eligible": true,
      "reason": "Explanation"
    }
  ],
  "managerApprovalRequired": false,
  "policyViolations": [],
  "missingInformation": []
}
`;

        console.log("Sending expense claim to Gemini...");

        // Step 4: Get Gemini response
        const response = await model.invoke(prompt);

        let responseText = response.content;

        if (Array.isArray(responseText)) {
            responseText = responseText
                .map(item => item.text || "")
                .join("");
        }

        // Remove possible Markdown formatting
        responseText = responseText
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();

        // Step 5: Parse and validate AI response
        const parsedResponse = JSON.parse(responseText);

        const validatedResult =
            ExpenseValidationSchema.parse(parsedResponse);

        console.log("Gemini expense validation completed!");

        return validatedResult;

    } catch (error) {
        console.error("Expense Validation Error:", error.message);
        throw error;
    }
}