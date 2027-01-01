import { useState } from "react";
import API from "../services/api";
import "./Login.css";

function Login({ onLogin, onRegister }) {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await API.post("/auth/login", formData);

            if (response.data.success) {
                onLogin(response.data);
            }

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to login. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">

            <div className="login-left">
                <div className="login-brand">
                    <div className="brand-icon">₹</div>
                    <h2>ReimburseAI</h2>
                </div>

                <div className="login-welcome">
                    <span className="welcome-tag">SMART EXPENSE MANAGEMENT</span>

                    <h1>
                        Expense Management,
                        <br />
                        Made Intelligent.
                    </h1>

                    <p>
                        Simplify reimbursement processing with AI-powered
                        expense validation, automated policy checking,
                        and transparent approval workflows.
                    </p>
                </div>

                <div className="login-footer">
                    AI Expense Reimbursement Approval System
                </div>
            </div>

            <div className="login-right">
                <div className="login-card">

                    <div className="login-heading">
                        <h2>Welcome Back!</h2>
                        <p>Sign in to access your account.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="login-form-group">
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

                        <div className="login-form-group">
                            <label>Password</label>

                            <div className="password-input-wrapper">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="login-submit-button"
                            disabled={loading}
                        >
                            {loading ? "Signing In..." : "Sign In"}
                        </button>

                    </form>

                    <div className="login-register">
                        Don't have an account?
                        <button onClick={onRegister}>
                            Register Now
                        </button>
                    </div>

                </div>
            </div>

        </div>
    );
}

export default Login;