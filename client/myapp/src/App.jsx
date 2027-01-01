import { useEffect, useState } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import SubmitExpense from "./pages/SubmitExpense";
import ManagerDashboard from "./pages/ManagerDashboard";
import MyReimbursements from "./pages/MyReimbursements";
import Settings from "./pages/Settings";

import API from "./services/api";
import "./App.css";

function App() {

    const [user, setUser] = useState(null);
    const [currentPage, setCurrentPage] = useState("login");
    const [authLoading, setAuthLoading] = useState(true);

    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // RESTORE LOGIN SESSION

    useEffect(() => {

        const restoreSession = async () => {

            const token = localStorage.getItem("token");

            if (!token) {
                setAuthLoading(false);
                return;
            }

            try {

                const response = await API.get("/auth/me");
                const loggedInUser = response.data.user;

                setUser(loggedInUser);

                setCurrentPage(
                    loggedInUser.role === "manager"
                        ? "manager"
                        : "dashboard"
                );

            } catch (error) {

                console.error("Session restoration failed:", error);

                localStorage.removeItem("token");
                setUser(null);
                setCurrentPage("login");

            } finally {

                setAuthLoading(false);

            }

        };

        restoreSession();

    }, []);


    // HANDLE LOGIN

    const handleLogin = (data) => {

        localStorage.setItem("token", data.token);
        setUser(data.user);

        setCurrentPage(
            data.user.role === "manager"
                ? "manager"
                : "dashboard"
        );

    };


    // HANDLE LOGOUT

    const handleLogout = () => {

        localStorage.removeItem("token");

        setUser(null);
        setClaims([]);
        setError("");
        setCurrentPage("login");

    };


    // FETCH EMPLOYEE REIMBURSEMENTS

    useEffect(() => {

        if (!user || user.role !== "employee") {
            setClaims([]);
            setLoading(false);
            return;
        }

        if (currentPage !== "dashboard") {
            return;
        }

        let isActive = true;

        const fetchReimbursements = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await API.get("/reimbursements");

                if (isActive) {
                    setClaims(response.data.reimbursements || []);
                }

            } catch (error) {

                console.error("Error fetching reimbursements:", error);

                if (isActive) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load reimbursement records."
                    );
                }

            } finally {

                if (isActive) {
                    setLoading(false);
                }

            }

        };

        fetchReimbursements();

        return () => {
            isActive = false;
        };

    }, [currentPage, user]);


    // EMPLOYEE STATISTICS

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


    // FORMAT DATE

    const formatDate = (date) => {

        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    };


    // AUTHENTICATION LOADING

    if (authLoading) {

        return (
            <div className="dashboard">
                <main className="main-content">
                    <h2>ExpenseAI</h2>
                    <p>Checking your login session...</p>
                </main>
            </div>
        );

    }


    // LOGIN PAGE

    if (!user && currentPage === "login") {

        return (
            <Login
                onLogin={handleLogin}
                onRegister={() => setCurrentPage("register")}
            />
        );

    }


    // REGISTER PAGE

    if (!user && currentPage === "register") {

        return (
            <Register
                onBack={() => setCurrentPage("login")}
            />
        );

    }


    // PROTECT AUTHENTICATED PAGES

    if (!user) {

        return (
            <Login
                onLogin={handleLogin}
                onRegister={() => setCurrentPage("register")}
            />
        );

    }


    // MANAGER DASHBOARD

    if (user.role === "manager") {

        return (
            <ManagerDashboard
                user={user}
                onBack={handleLogout}
            />
        );

    }


    // SETTINGS PAGE

    if (currentPage === "settings") {

        return (
            <Settings
            user={user}
            onBack={() => setCurrentPage("dashboard")}
            onUserUpdate={(updatedUser) => setUser(updatedUser)}
            />
        );

    }


    // EMPLOYEE SUBMIT EXPENSE PAGE

    if (currentPage === "submit") {

        return (
            <SubmitExpense
                user={user}
                onBack={() => setCurrentPage("dashboard")}
            />
        );

    }


    // EMPLOYEE REIMBURSEMENTS PAGE

    if (currentPage === "reimbursements") {

        return (
            <MyReimbursements
                user={user}
                onBack={() => setCurrentPage("dashboard")}
            />
        );

    }


    // EMPLOYEE DASHBOARD

    return (

        <div className="dashboard">

            {/* SIDEBAR */}

            <aside className="sidebar">

                <div className="logo">
                    <h2>Expense<span>AI</span></h2>
                </div>

                <div className="sidebar-menu">

                    <p className="menu-heading">MAIN MENU</p>

                    <div
                        className={`menu-item ${currentPage === "dashboard" ? "active" : ""}`}
                        onClick={() => setCurrentPage("dashboard")}
                    >
                        ▦ Dashboard
                    </div>

                    <div
                        className={`menu-item ${currentPage === "submit" ? "active" : ""}`}
                        onClick={() => setCurrentPage("submit")}
                    >
                        ＋ Submit Expense
                    </div>

                    <div
                        className={`menu-item ${currentPage === "reimbursements" ? "active" : ""}`}
                        onClick={() => setCurrentPage("reimbursements")}
                    >
                        ▤ My Reimbursements
                    </div>

                    <p className="menu-heading">ACCOUNT</p>

                    <div
                        className={`menu-item ${currentPage === "settings" ? "active" : ""}`}
                        onClick={() => setCurrentPage("settings")}
                    >
                        ⚙ Settings
                    </div>

                    <div
                        className="menu-item"
                        onClick={handleLogout}
                    >
                        ↪ Logout
                    </div>

                </div>


                {/* PROFILE */}

                <div className="sidebar-bottom">

                    <div className="profile-avatar">
                        {user.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <h4>{user.employeeId}</h4>
                        <p>Employee</p>
                    </div>

                </div>

            </aside>


            {/* MAIN CONTENT */}

            <main className="main-content">

                {/* TOPBAR */}

                <header className="topbar">

                    <div>
                        <h2>Employee Dashboard</h2>

                        <p>
                            Welcome back! Manage your expense reimbursements.
                        </p>
                    </div>

                    <div className="employee-info">

                        <div className="profile-avatar">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>

                        <span>{user.name}</span>

                    </div>

                </header>


                {/* WELCOME SECTION */}

                <section className="welcome-section">

                    <div>

                        <h1>Welcome Back, {user.name}!</h1>

                        <p>
                            Track your expenses and reimbursement requests
                            in one place.
                        </p>

                    </div>

                    <button
                        className="primary-button"
                        onClick={() => setCurrentPage("submit")}
                    >
                        + Submit Expense
                    </button>

                </section>


                {/* STATISTICS */}

                <section className="stats-container">

                    <div className="stat-card">
                        <p>Total Claims</p>
                        <h2>{totalClaims}</h2>
                        <span>All submitted claims</span>
                    </div>

                    <div className="stat-card">
                        <p>Pending Claims</p>
                        <h2>{pendingClaims}</h2>
                        <span>Awaiting manager review</span>
                    </div>

                    <div className="stat-card">
                        <p>Approved Claims</p>
                        <h2>{approvedClaims}</h2>
                        <span>Successfully approved</span>
                    </div>

                    <div className="stat-card">
                        <p>Rejected Claims</p>
                        <h2>{rejectedClaims}</h2>
                        <span>Rejected by manager</span>
                    </div>

                </section>


                {/* RECENT REIMBURSEMENTS */}

                <section className="recent-section">

                    <div className="section-heading">

                        <div>
                            <h2>Recent Reimbursements</h2>
                            <p>Track your latest expense claims.</p>
                        </div>

                        <button
                            className="secondary-button"
                            onClick={() => setCurrentPage("reimbursements")}
                        >
                            View All
                        </button>

                    </div>


                    {loading ? (

                        <p>Loading reimbursement records...</p>

                    ) : error ? (

                        <p>{error}</p>

                    ) : claims.length === 0 ? (

                        <p>No reimbursement claims found.</p>

                    ) : (

                        <div className="table-container">

                            <table>

                                <thead>
                                    <tr>
                                        <th>Claim ID</th>
                                        <th>Category</th>
                                        <th>Amount</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {claims.map(claim => (

                                        <tr key={claim.threadId}>

                                            <td>
                                                #{claim.threadId.slice(0, 8)}
                                            </td>

                                            <td>
                                                {claim.claimDetails?.expenseCategory}
                                            </td>

                                            <td>
                                                ₹{claim.claimDetails?.claimedAmount}
                                            </td>

                                            <td>
                                                {formatDate(
                                                    claim.claimDetails?.expenseDate
                                                )}
                                            </td>

                                            <td>
                                                <span
                                                    className={`status ${claim.reimbursementStatus}`}
                                                >
                                                    {claim.reimbursementStatus}
                                                </span>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

        </div>

    );

}

export default App;