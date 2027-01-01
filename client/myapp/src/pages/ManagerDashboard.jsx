import { useEffect, useState } from "react";
import API from "../services/api";
import "./ManagerDashboard.css";

function ManagerDashboard({ onBack, user }) {

    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notification, setNotification] = useState(null);
    const [comments, setComments] = useState({});
    const [processingId, setProcessingId] = useState("");

    const MANAGER_ID = user.employeeId;

    // Fetch all reimbursement claims
    const fetchClaims = async () => {

        try {
            setLoading(true);
            setError("");

            const response = await API.get("/reimbursements");

            setClaims(response.data.reimbursements || []);

        } catch (err) {

            console.error("Error fetching claims:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load reimbursement claims."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClaims();
    }, [user.employeeId]);

    // Approve or reject a claim
    const handleDecision = async (threadId, decision) => {

        if (processingId) return;

        const confirmation = window.confirm(
            `Are you sure you want to ${decision} this claim?`
        );

        if (!confirmation) return;

        try {

            setProcessingId(threadId);
            setNotification(null);
            setError("");

            const response = await API.post(
                `/reimbursements/${threadId}/decision`,
                {
                    decision,
                    comments: comments[threadId] || ""
                }
            );

            setNotification({
                type: "success",
                message: response.data.message ||
                    `Claim ${decision} successfully!`
            });

            // Refresh claims after manager decision
            await fetchClaims();

        } catch (err) {

            console.error("Manager decision error:", err);

            setNotification({
                type: "error",
                message:
                    err.response?.data?.message ||
                    "Unable to process manager decision. Please try again."
            });

        } finally {

            setProcessingId("");

        }
    };

    const pendingClaims = claims.filter(
        claim => claim.reimbursementStatus === "pending"
    );

    const approvedClaims = claims.filter(
        claim => claim.reimbursementStatus === "approved"
    );

    const rejectedClaims = claims.filter(
        claim => claim.reimbursementStatus === "rejected"
    );

    const formatDate = (date) => {

        return date
            ? new Date(date).toLocaleDateString("en-IN")
            : "N/A";

    };

    return (

        <div className="manager-dashboard">

            {/* HEADER */}

            <header className="manager-header">

                <button
                    className="manager-back-button"
                    onClick={onBack}
                    type="button"
                >
                    ← Back
                </button>

                <div>
                    <h1>Manager Dashboard</h1>

                    <p>
                        Review and manage employee reimbursement requests.
                    </p>
                </div>

                <div className="manager-profile">

                    <div className="manager-avatar">
                        {user.name?.charAt(0).toUpperCase() || "M"}
                    </div>

                    <div>
                        <h4>{user.name}</h4>
                        <p>{MANAGER_ID} · Manager</p>
                    </div>

                </div>

            </header>


            {/* NOTIFICATIONS */}

            {notification && (

                <div
                    className={
                        notification.type === "success"
                            ? "manager-success"
                            : "manager-error"
                    }
                    role="status"
                >
                    {notification.type === "success" ? "✓ " : "⚠️ "}
                    {notification.message}
                </div>

            )}


            {/* STATISTICS */}

            <section className="manager-stats">

                <div className="manager-stat-card">
                    <p>Total Claims</p>
                    <h2>{claims.length}</h2>
                </div>

                <div className="manager-stat-card">
                    <p>Pending Claims</p>
                    <h2>{pendingClaims.length}</h2>
                </div>

                <div className="manager-stat-card">
                    <p>Approved Claims</p>
                    <h2>{approvedClaims.length}</h2>
                </div>

                <div className="manager-stat-card">
                    <p>Rejected Claims</p>
                    <h2>{rejectedClaims.length}</h2>
                </div>

            </section>


            {/* PENDING CLAIMS */}

            <section className="pending-section">

                <div className="manager-section-heading">

                    <div>
                        <h2>Pending Reimbursement Requests</h2>

                        <p>
                            Review AI-validated claims before making a decision.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={() => {
                            setNotification(null);
                            fetchClaims();
                        }}
                        disabled={loading || Boolean(processingId)}
                        type="button"
                    >
                        {loading ? "⏳ Loading..." : "↻ Refresh"}
                    </button>

                </div>


                {/* LOADING */}

                {loading ? (

                    <p className="manager-message" role="status">
                        ⏳ Loading reimbursement claims...
                    </p>

                ) : error ? (

                    <div className="manager-error" role="alert">
                        ⚠️ {error}

                        <button
                            onClick={fetchClaims}
                            type="button"
                        >
                            Try Again
                        </button>
                    </div>

                ) : pendingClaims.length === 0 ? (

                    <div className="empty-claims">
                        <h3>✓ No Pending Claims</h3>

                        <p>
                            There are currently no reimbursement requests
                            awaiting approval.
                        </p>
                    </div>

                ) : (

                    <div className="claims-list">

                        {pendingClaims.map(claim => (

                            <div
                                className="claim-card"
                                key={claim.threadId}
                            >

                                <div className="claim-card-header">

                                    <div>
                                        <h3>
                                            Claim #{claim.threadId.slice(0, 8)}
                                        </h3>

                                        <p>
                                            Employee ID: {claim.employeeId}
                                        </p>
                                    </div>

                                    <span className="pending-badge">
                                        Pending
                                    </span>

                                </div>


                                {/* EXPENSE DETAILS */}

                                <div className="claim-details">

                                    <div>
                                        <label>Category</label>
                                        <p>
                                            {claim.claimDetails?.expenseCategory}
                                        </p>
                                    </div>

                                    <div>
                                        <label>Claimed Amount</label>
                                        <p>
                                            ₹{claim.claimDetails?.claimedAmount}
                                        </p>
                                    </div>

                                    <div>
                                        <label>Expense Date</label>
                                        <p>
                                            {formatDate(
                                                claim.claimDetails?.expenseDate
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <label>Receipt</label>

                                        <p>
                                            {claim.fileName || "Receipt unavailable"}
                                        </p>

                                        {claim.receiptUrl && (

                                            <a
                                                href={
                                                    claim.receiptUrl?.startsWith("http")
                                                    ? claim.receiptUrl
                                                    : `${import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:3001"}${claim.receiptUrl}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="view-receipt-button"
                                            >
                                                📄 View Receipt
                                            </a>

                                        )}

                                    </div>

                                </div>


                                {/* DESCRIPTION */}

                                <div className="claim-information">

                                    <h4>Expense Description</h4>
                                    <p>
                                        {claim.claimDetails?.description}
                                    </p>

                                    <h4>Business Purpose</h4>
                                    <p>
                                        {claim.claimDetails?.businessPurpose}
                                    </p>

                                </div>


                                {/* AI VALIDATION */}

                                <div className="ai-validation">

                                    <h4>AI Validation Results</h4>

                                    <p>
                                        <strong>AI Status:</strong>{" "}
                                        {claim.validationResult?.overallStatus}
                                    </p>

                                    <p>
                                        <strong>AI Summary:</strong>{" "}
                                        {claim.validationResult?.summary}
                                    </p>

                                    <p>
                                        <strong>AI Manager Approval Required:</strong>{" "}
                                        {claim.validationResult?.managerApprovalRequired
                                            ? "Yes"
                                            : "No"}
                                    </p>


                                    {claim.validationResult?.expenses?.map(
                                        (expense, index) => (

                                            <div
                                                className="expense-result"
                                                key={index}
                                            >

                                                <p>
                                                    <strong>
                                                        {expense.category}
                                                    </strong>
                                                    {" - ₹"}
                                                    {expense.amount}
                                                </p>

                                                <p>{expense.reason}</p>

                                            </div>

                                        )
                                    )}


                                    {claim.validationResult?.policyViolations?.length > 0 && (

                                        <div className="policy-warning">

                                            <strong>Policy Violations:</strong>

                                            {claim.validationResult.policyViolations.map(
                                                (violation, index) => (
                                                    <p key={index}>
                                                        {violation}
                                                    </p>
                                                )
                                            )}

                                        </div>

                                    )}

                                </div>


                                {/* MANAGER COMMENTS */}

                                <div className="manager-comments">

                                    <label>Manager Comments</label>

                                    <textarea
                                        placeholder="Enter approval or rejection comments..."
                                        value={comments[claim.threadId] || ""}
                                        disabled={processingId === claim.threadId}
                                        onChange={(e) =>
                                            setComments({
                                                ...comments,
                                                [claim.threadId]: e.target.value
                                            })
                                        }
                                    />

                                </div>


                                {/* ACTION BUTTONS */}

                                <div className="decision-buttons">

                                    <button
                                        className="approve-button"
                                        onClick={() =>
                                            handleDecision(
                                                claim.threadId,
                                                "approved"
                                            )
                                        }
                                        disabled={Boolean(processingId)}
                                        type="button"
                                    >
                                        {processingId === claim.threadId
                                            ? "⏳ Processing..."
                                            : "✓ Approve Claim"}
                                    </button>


                                    <button
                                        className="reject-button"
                                        onClick={() =>
                                            handleDecision(
                                                claim.threadId,
                                                "rejected"
                                            )
                                        }
                                        disabled={Boolean(processingId)}
                                        type="button"
                                    >
                                        {processingId === claim.threadId
                                            ? "⏳ Processing..."
                                            : "✕ Reject Claim"}
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </section>

        </div>

    );

}

export default ManagerDashboard;