import {
  StateGraph,
  START,
  END,
  interrupt
} from "@langchain/langgraph";

import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";

import {
  retrievePoliciesNode,
  validateExpenseNode
} from "./reimbursementNodes.js";

import { ReimbursementState } from "./reimbursementState.js";

import { mongoClient } from "../config/db.js";


// NODE 3: Manager Approval
async function managerApprovalNode(state) {

  console.log("\n--- Waiting for Manager Approval ---");

  // Pause the workflow and request a manager's decision
  const decision = interrupt({
    message: "Manager approval is required for this reimbursement.",
    employeeId: state.employeeId,
    claimDetails: state.claimDetails,
    validationResult: state.validationResult
  });

  // Process the manager's decision after resuming
  const approved =
    decision === "approved" ||
    decision?.decision === "approved";

  console.log("Manager Decision:", approved ? "Approved" : "Rejected");

  return {
    managerDecision: decision,
    reimbursementStatus: approved ? "approved" : "rejected"
  };
}


// NODE 4: Reject Policy-Violating Claims
async function rejectClaimNode(state) {

  console.log("\n--- Claim Rejected ---");

  return {
    reimbursementStatus: "rejected",
    managerDecision: "not_required"
  };
}


// CONDITIONAL ROUTING
function routeAfterValidation(state) {

  if (state.validationResult.overallStatus === "ineligible") {
    return "rejectClaim";
  }

  return "managerApproval";
}


// CREATE LANGGRAPH WORKFLOW
export async function createReimbursementGraph() {

  console.log("\nInitializing Reimbursement Workflow...");

  // Initialize MongoDB checkpointer
  const checkpointer = new MongoDBSaver({
    client: mongoClient,
    dbName: "reimbursement_ai"
  });

  await checkpointer.setup();

  // Build the graph
  const workflow = new StateGraph(ReimbursementState)

    .addNode("retrievePolicies", retrievePoliciesNode)

    .addNode("validateExpense", validateExpenseNode)

    .addNode("managerApproval", managerApprovalNode)

    .addNode("rejectClaim", rejectClaimNode);


  // Define workflow connections
  workflow.addEdge(START, "retrievePolicies");

  workflow.addEdge("retrievePolicies", "validateExpense");

  // Route based on Gemini's validation result
  workflow.addConditionalEdges(
    "validateExpense",
    routeAfterValidation,
    {
      managerApproval: "managerApproval",
      rejectClaim: "rejectClaim"
    }
  );

  workflow.addEdge("managerApproval", END);

  workflow.addEdge("rejectClaim", END);


  // Compile workflow with persistent MongoDB checkpointer
  const graph = workflow.compile({
    checkpointer
  });

  console.log("Reimbursement Workflow Initialized Successfully!");

  return graph;
}