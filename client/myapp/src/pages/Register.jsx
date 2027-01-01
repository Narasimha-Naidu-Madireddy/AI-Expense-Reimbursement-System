import { useState } from "react";
import API from "../services/api";
import "./Register.css";

function Register({ onBack }) {

    const [formData, setFormData] = useState({
        name: "",
        employeeId: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            const response = await API.post("/auth/register", {
                name: formData.name,
                employeeId: formData.employeeId,
                email: formData.email,
                password: formData.password
            });

            if (response.data.success) {
                setSuccess("Registration successful! You can now login.");

                setFormData({
                    name: "",
                    employeeId: "",
                    email: "",
                    password: "",
                    confirmPassword: ""
                });
            }

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">

            <div className="register-left">

                <div className="register-brand">
                    <div className="register-brand-icon">₹</div>
                    <h2>ReimburseAI</h2>
                </div>

                <div className="register-welcome">

                    <span>JOIN OUR PLATFORM</span>

                    <h1>
                        Manage Your
                        <br />
                        Expenses Smarter.
                    </h1>

                    <p>
                        Create your employee account and experience
                        intelligent expense management with AI-powered
                        reimbursement processing.
                    </p>

                </div>

                <div className="register-footer">
                    AI Expense Reimbursement Approval System
                </div>

            </div>

            <div className="register-right">

                <div className="register-card">

                    <div className="register-heading">
                        <h2>Create Account</h2>
                        <p>Register as a new employee.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="register-form-group">
                            <label>Full Name</label>

                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="register-form-group">
                            <label>Employee ID</label>

                            <input
                                type="text"
                                name="employeeId"
                                placeholder="Enter employee ID"
                                value={formData.employeeId}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="register-form-group">
                            <label>Email Address</label>

                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="register-form-group">
                            <label>Password</label>

                            <div className="register-password-wrapper">

                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Minimum 8 characters"
                                    value={formData.password}
                                    onChange={handleChange}
                                    minLength="8"
                                    required
                                />

                                <button
                                    type="button"
                                    className="register-password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>

                            </div>
                        </div>

                        <div className="register-form-group">
                            <label>Confirm Password</label>

                            <input
                                type={showPassword ? "text" : "password"}
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {error && (
                            <div className="register-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="register-success">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="register-submit-button"
                            disabled={loading}
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                        </button>

                    </form>

                    <div className="register-login">

                        Already have an account?

                        <button onClick={onBack}>
                            Sign In
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Register;