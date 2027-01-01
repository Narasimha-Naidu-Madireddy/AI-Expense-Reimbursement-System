import { Annotation } from "@langchain/langgraph";

export const ReimbursementState = Annotation.Root({

  // Unique workflow identifier
  threadId: Annotation(),

  // Employee information
  employeeId: Annotation(),

  // Receipt information
  receiptText: Annotation(),

  // Employee-submitted claim details
  claimDetails: Annotation(),

  // Policies retrieved using RAG
  retrievedPolicies: Annotation(),

  // Gemini AI validation result
  validationResult: Annotation(),

  // Manager approval information
  managerDecision: Annotation(),

  // Final reimbursement status
  reimbursementStatus: Annotation(),

  // Error handling
  error: Annotation()

});