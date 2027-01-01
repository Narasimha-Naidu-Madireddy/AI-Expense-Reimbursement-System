import { useEffect, useState } from "react";
import API from "../services/api";
import "./MyReimbursements.css";

function MyReimbursements({ onBack, user }) {

    const EMPLOYEE_ID = user.employeeId;

    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notification, setNotification] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedClaim, setSelectedClaim] = useState(null);

    // Fetch employee reimbursement records
    const fetchClaims = async (showMessage = false) => {

        try {
            setLoading(true);
            setError("");
            setNotification(null);

            const response = await API.get("/reimbursements");

            const allClaims = response.data.reimbursements || [];

            const employeeClaims = allClaims.filter(
                claim => claim.employeeId === EMPLOYEE_ID
            );

            setClaims(employeeClaims);

            if (showMessage) {
                setNotification({
                    type: "success",
                    message: "Reimbursement records refreshed successfully!"
                });
            }

        } catch (err) {

            console.error("Error fetching claims:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load reimbursement records."
            );

            if (showMessage) {
                setNotification({
                    type: "error",
                    message: "Unable to refresh reimbursement records."
                });
            }

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
    fetchClaims();
}, [user.employeeId]);

    // Format date
    const formatDate = (date) => {

        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    };

    // Search and status filtering
    const filteredClaims = claims.filter((claim) => {

        const search = searchTerm.toLowerCase();

        const matchesSearch =
            claim.threadId?.toLowerCase().includes(search) ||
            claim.claimDetails?.expenseCategory?.toLowerCase().includes(search) ||
            claim.claimDetails?.description?.toLowerCase().includes(search) ||
            claim.fileName?.toLowerCase().includes(search);

        const matchesStatus =
            statusFilter === "all" ||
            claim.reimbursementStatus === statusFilter;

        return matchesSearch && matchesStatus;

    });

    // Statistics
    const totalClaims = claims.length;

    const pendingClaims = claims.filter(
        claim => claim.reimbursementStatus === "pending"
    ).length;

    const approvedClaims = claims.filter(
        claim => claim.reimbursementStatus === "approved"
    ).length;

    const rejectedClaims = claims.filter(
        claim => claim.reimbursementStatus === "rejected"
    ).length;

    return (

        <div className="my-reimbursements">

            {/* Back Button */}
            <button
                className="back-button"
                onClick={onBack}
                type="button"
            >
                ← Employee Dashboard
            </button>

            {/* Header */}
            <div className="reimbursements-header">

                <h1>My Reimbursements</h1>

                <p>
                    View, search and track all your submitted expense claims.
                </p>

            </div>

            {/* Notifications */}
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

            {/* Statistics */}
            <div className="reimbursement-stats">

                <div className="reimbursement-stat-card">
                    <p>Total Claims</p>
                    <h2>{totalClaims}</h2>
                </div>

                <div className="reimbursement-stat-card">
                    <p>Pending</p>
                    <h2>{pendingClaims}</h2>
                </div>

                <div className="reimbursement-stat-card">
                    <p>Approved</p>
                    <h2>{approvedClaims}</h2>
                </div>

                <div className="reimbursement-stat-card">
                    <p>Rejected</p>
                    <h2>{rejectedClaims}</h2>
                </div>

            </div>

            {/* Loading and Error */}
            {loading ? (

                <p className="loading-message" role="status">
                    ⏳ Loading reimbursement records...
                </p>

            ) : error ? (

                <div className="error-message" role="alert">

                    ⚠️ {error}

                    <button
                        type="button"
                        onClick={() => fetchClaims()}
                    >
                        Try Again
                    </button>

                </div>

            ) : (

                <>

                    {/* Search and Filter */}
                    <div className="reimbursement-filters">

                        <input
                            type="text"
                            placeholder="Search by claim ID, category, description or receipt..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>

                        <button
                            type="button"
                            className="refresh-button"
                            onClick={() => fetchClaims(true)}
                            disabled={loading}
                        >
                            ↻ Refresh
                        </button>

                    </div>

                    {/* Claims Table */}
                    {filteredClaims.length === 0 ? (

                        <div className="empty-message">

                            <h3>
                                {totalClaims === 0
                                    ? "No Reimbursement Claims Yet"
                                    : "No Matching Claims"}
                            </h3>

                            <p>
                                {totalClaims === 0
                                    ? "Your submitted reimbursement claims will appear here."
                                    : "Try changing your search or status filter."}
                            </p>

                        </div>

                    ) : (

                        <div className="reimbursements-table-container">

                            <table className="reimbursements-table">

                                <thead>
                                    <tr>
                                        <th>Claim ID</th>
                                        <th>Employee ID</th>
                                        <th>Category</th>
                                        <th>Amount</th>
                                        <th>Expense Date</th>
                                        <th>Submitted On</th>
                                        <th>Receipt</th>
                                        <th>AI Status</th>
                                        <th>Final Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredClaims.map((claim) => (

                                        <tr key={claim.threadId}>

                                            <td>
                                                #{claim.threadId.slice(0, 8)}
                                            </td>

                                            <td>{claim.employeeId}</td>

                                            <td>
                                                {claim.claimDetails?.expenseCategory || "N/A"}
                                            </td>

                                            <td>
                                                ₹{claim.claimDetails?.claimedAmount ?? "N/A"}
                                            </td>

                                            <td>
                                                {formatDate(claim.claimDetails?.expenseDate)}
                                            </td>

                                            <td>
                                                {formatDate(claim.createdAt)}
                                            </td>

                                            <td>

                                                <div className="receipt-cell">

                                                    <span>
                                                        {claim.fileName || "N/A"}
                                                    </span>

                                                    {claim.receiptUrl && (

                                                        <a
                                                            href={
                                                                claim.receiptUrl?.startsWith("http")
                                                                ? claim.receiptUrl
                                                                : `${import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:3001"}${claim.receiptUrl}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="employee-view-receipt"
                                                        >
                                                            📄 View
                                                        </a>

                                                    )}

                                                </div>

                                            </td>

                                            <td>
                                                <span className="ai-status">
                                                    {claim.validationResult?.overallStatus || "N/A"}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`claim-status ${claim.reimbursementStatus}`}
                                                >
                                                    {claim.reimbursementStatus}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    className="view-claim-button"
                                                    onClick={() => setSelectedClaim(claim)}
                                                    type="button"
                                                >
                                                    View Details
                                                </button>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                    <div className="claims-count">

                        Showing {filteredClaims.length} of {totalClaims} reimbursement claims.

                    </div>

                </>

            )}

            {/* Claim Details Modal */}
            {selectedClaim && (

                <div className="claim-modal-overlay">

                    <div className="claim-details-modal">

                        <div className="claim-modal-header">

                            <div>
                                <h2>Claim Details</h2>

                                <p>
                                    Claim #{selectedClaim.threadId.slice(0, 8)}
                                </p>
                            </div>

                            <button
                                className="close-modal-button"
                                onClick={() => setSelectedClaim(null)}
                                type="button"
                            >
                                ✕
                            </button>

                        </div>

                        <div className="claim-details-content">

                            <h3>Employee Information</h3>

                            <p>
                                <strong>Employee ID:</strong> {selectedClaim.employeeId}
                            </p>

                            <p>
                                <strong>Claim ID:</strong> {selectedClaim.threadId}
                            </p>

                            <h3>Expense Information</h3>

                            <p>
                                <strong>Category:</strong> {selectedClaim.claimDetails?.expenseCategory}
                            </p>

                            <p>
                                <strong>Description:</strong> {selectedClaim.claimDetails?.description}
                            </p>

                            <p>
                                <strong>Business Purpose:</strong> {selectedClaim.claimDetails?.businessPurpose}
                            </p>

                            <p>
                                <strong>Claimed Amount:</strong> ₹{selectedClaim.claimDetails?.claimedAmount}
                            </p>

                            <p>
                                <strong>Expense Date:</strong> {formatDate(selectedClaim.claimDetails?.expenseDate)}
                            </p>

                            <p>
                                <strong>Receipt:</strong> {selectedClaim.fileName || "N/A"}
                            </p>

                            {selectedClaim.receiptUrl && (

                                <a
                                    href={`http://localhost:3001${selectedClaim.receiptUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="employee-view-receipt"
                                >
                                    📄 View Uploaded Receipt
                                </a>

                            )}

                            <p>
                                <strong>Extraction Method:</strong> {selectedClaim.extractionMethod || "N/A"}
                            </p>

                            <h3>AI Validation Results</h3>

                            <p>
                                <strong>AI Status:</strong> {selectedClaim.validationResult?.overallStatus || "N/A"}
                            </p>

                            <p>
                                <strong>AI Summary:</strong> {selectedClaim.validationResult?.summary || "N/A"}
                            </p>

                            <p>
                                <strong>Manager Approval Required:</strong>{" "}
                                {selectedClaim.validationResult?.managerApprovalRequired ? "Yes" : "No"}
                            </p>

                            <h3>Expense Validation Breakdown</h3>

                            {selectedClaim.validationResult?.expenses?.length > 0 ? (

                                selectedClaim.validationResult.expenses.map((expense, index) => (

                                    <div className="expense-validation-item" key={index}>

                                        <p>
                                            <strong>Category:</strong> {expense.category}
                                        </p>

                                        <p>
                                            <strong>Amount:</strong> ₹{expense.amount}
                                        </p>

                                        <p>
                                            <strong>Policy Limit:</strong>{" "}
                                            {expense.policyLimit != null
                                                ? `₹${expense.policyLimit}`
                                                : "N/A"}
                                        </p>

                                        <p>
                                            <strong>Eligible:</strong>{" "}
                                            {expense.eligible ? "Yes" : "No"}
                                        </p>

                                        <p>
                                            <strong>Reason:</strong> {expense.reason}
                                        </p>

                                    </div>

                                ))

                            ) : (
                                <p>No expense breakdown available.</p>
                            )}

                            <h3>Policy Violations</h3>

                            {selectedClaim.validationResult?.policyViolations?.length > 0 ? (

                                <ul>
                                    {selectedClaim.validationResult.policyViolations.map(
                                        (violation, index) => (
                                            <li key={index}>{violation}</li>
                                        )
                                    )}
                                </ul>

                            ) : (
                                <p>No policy violations found.</p>
                            )}

                            <h3>Missing Information</h3>

                            {selectedClaim.validationResult?.missingInformation?.length > 0 ? (

                                <ul>
                                    {selectedClaim.validationResult.missingInformation.map(
                                        (item, index) => (
                                            <li key={index}>{item}</li>
                                        )
                                    )}
                                </ul>

                            ) : (
                                <p>No missing information.</p>
                            )}

                            <h3>Manager Decision</h3>

                            <p>
                                <strong>Final Status:</strong>{" "}
                                {selectedClaim.reimbursementStatus}
                            </p>

                            <p>
                                <strong>Manager ID:</strong>{" "}
                                {selectedClaim.managerDecision?.managerId || "Not yet decided"}
                            </p>

                            <p>
                                <strong>Manager Comments:</strong>{" "}
                                {selectedClaim.managerDecision?.comments || "No comments available"}
                            </p>

                        </div>

                        <div className="claim-modal-footer">

                            <button
                                onClick={() => setSelectedClaim(null)}
                                type="button"
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default MyReimbursements;