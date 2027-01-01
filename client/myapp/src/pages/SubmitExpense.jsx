import { useState } from "react";
import API from "../services/api";
import "./SubmitExpense.css";

function SubmitExpense({ onBack, user }) {

    const [formData, setFormData] = useState({
        employeeId: user.employeeId,
        expenseCategory: "",
        description: "",
        businessPurpose: "",
        claimedAmount: "",
        expenseDate: ""
    });

    const [receipt, setReceipt] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Receipt validation
    const handleReceiptChange = (e) => {
        const file = e.target.files[0];

        setResult(null);
        setError("");

        if (!file) {
            setReceipt(null);
            return;
        }

        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setReceipt(null);
            setError("Invalid file format. Please upload PDF, JPG, PNG or WEBP.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setReceipt(null);
            setError("File size exceeds 5 MB. Please upload a smaller file.");
            e.target.value = "";
            return;
        }

        setReceipt(file);
    };

    // Submit reimbursement claim
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setResult(null);

        if (!receipt) {
            setError("Please upload your expense receipt.");
            return;
        }

        try {
            setLoading(true);

            const data = new FormData();

            Object.entries(formData).forEach(([key, value]) => {
                data.append(key, value);
            });

            data.append("receipt", receipt);

            const response = await API.post(
                "/reimbursements/submit",
                data
            );

            setResult(response.data);

        } catch (err) {
            console.error("Submission Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to submit reimbursement claim. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="submit-page">

            <div className="submit-header">

                <button
                    onClick={onBack}
                    className="back-button"
                    type="button"
                >
                    ← Back to Dashboard
                </button>

                <h1>Submit Expense Claim</h1>

                <p>
                    Enter your expense information and upload your receipt
                    for AI-powered reimbursement validation.
                </p>

            </div>

            <form onSubmit={handleSubmit} className="expense-form">

                {/* Employee Information */}
                <div className="form-section">

                    <h2>Employee Information</h2>

                    <label>Employee ID</label>

                    <input
                        type="text"
                        name="employeeId"
                        value={formData.employeeId}
                        readOnly
                    />

                </div>

                {/* Expense Details */}
                <div className="form-section">

                    <h2>Expense Details</h2>

                    <div className="form-grid">

                        <div className="form-group">

                            <label>Expense Category *</label>

                            <select
                                name="expenseCategory"
                                value={formData.expenseCategory}
                                onChange={handleChange}
                                required
                                disabled={loading}
                            >
                                <option value="">Select Category</option>
                                <option value="Travel">Travel</option>
                                <option value="Food and Meal">Food and Meal</option>
                                <option value="Accommodation">Accommodation</option>
                                <option value="Office Supplies">Office Supplies</option>
                            </select>

                        </div>

                        <div className="form-group">

                            <label>Claimed Amount (₹) *</label>

                            <input
                                type="number"
                                name="claimedAmount"
                                placeholder="Enter amount"
                                min="1"
                                step="0.01"
                                value={formData.claimedAmount}
                                onChange={handleChange}
                                required
                                disabled={loading}
                            />

                        </div>

                        <div className="form-group">

                            <label>Expense Date *</label>

                            <input
                                type="date"
                                name="expenseDate"
                                value={formData.expenseDate}
                                onChange={handleChange}
                                required
                                disabled={loading}
                            />

                        </div>

                        <div className="form-group">

                            <label>Description *</label>

                            <input
                                type="text"
                                name="description"
                                placeholder="Describe your expense"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                disabled={loading}
                            />

                        </div>

                    </div>

                    <div className="form-group full-width">

                        <label>Business Purpose *</label>

                        <textarea
                            name="businessPurpose"
                            placeholder="Explain why this expense was incurred for company work..."
                            value={formData.businessPurpose}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />

                    </div>

                </div>

                {/* Receipt Upload */}
                <div className="form-section">

                    <h2>Upload Expense Receipt</h2>

                    <div className="upload-box">

                        <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.webp"
                            onChange={handleReceiptChange}
                            required
                            disabled={loading}
                        />

                        <p>
                            Supported formats: PDF, JPG, PNG and WEBP
                        </p>

                        <p>Maximum file size: 5 MB</p>

                        {receipt && (
                            <p className="file-name">
                                Selected: {receipt.name}
                            </p>
                        )}

                    </div>

                </div>

                {/* Error Message */}
                {error && (
                    <div
                        className="error-message"
                        role="alert"
                    >
                        ⚠️ {error}
                    </div>
                )}

                {/* Success Message */}
                {result && (
                    <div
                        className="result-box"
                        role="status"
                    >

                        <h2>✓ Claim Submitted Successfully!</h2>

                        <p>
                            AI Validation:{" "}
                            {result.validationResult?.overallStatus}
                        </p>

                        <p>
                            Reimbursement Status:{" "}
                            {result.reimbursementStatus}
                        </p>

                        <p>
                            Thread ID: {result.threadId}
                        </p>

                        <p>{result.message}</p>

                    </div>
                )}

                {/* Submit Button */}
                <button
                    type="submit"
                    className="submit-button"
                    disabled={loading}
                >
                    {loading
                        ? "⏳ AI is validating your expense..."
                        : "Submit Reimbursement Claim"}
                </button>

                {loading && (
                    <p className="loading-message">
                        Please wait. Receipt extraction, policy checking
                        and AI validation are in progress.
                    </p>
                )}

            </form>

        </div>
    );
}

export default SubmitExpense;