import { useState } from "react";
import API from "../services/api";
import "./Settings.css";

function Settings({ user, onBack, onUserUpdate }) {

    const [name, setName] = useState(user.name || "");

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [profileLoading, setProfileLoading] = useState(false);
    const [passwordLoading, setPasswordLoading] = useState(false);

    const [profileMessage, setProfileMessage] = useState("");
    const [profileError, setProfileError] = useState("");

    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");


    // UPDATE PROFILE

    const handleProfileUpdate = async (e) => {

        e.preventDefault();

        setProfileMessage("");
        setProfileError("");

        if (!name.trim()) {
            setProfileError("Name cannot be empty.");
            return;
        }

        try {

            setProfileLoading(true);

            const response = await API.put("/auth/profile", {
                name: name.trim()
            });

            onUserUpdate({
                ...user,
                name: response.data.user.name
            });

            setProfileMessage(response.data.message);

        } catch (error) {

            setProfileError(
                error.response?.data?.message ||
                "Unable to update profile."
            );

        } finally {

            setProfileLoading(false);

        }

    };


    // CHANGE PASSWORD

    const handlePasswordChange = async (e) => {

        e.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (newPassword.length < 8) {
            setPasswordError("New password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        try {

            setPasswordLoading(true);

            const response = await API.put("/auth/change-password", {
                currentPassword,
                newPassword,
                confirmPassword
            });

            setPasswordMessage(response.data.message);

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

        } catch (error) {

            setPasswordError(
                error.response?.data?.message ||
                "Unable to change password."
            );

        } finally {

            setPasswordLoading(false);

        }

    };


    return (

        <div className="settings-page">

            {/* HEADER */}

            <header className="settings-header">

                <div>
                    <h1>Account Settings</h1>
                    <p>Manage your profile and account security.</p>
                </div>

                <button
                    className="settings-back-button"
                    onClick={onBack}
                >
                    ← Back to Dashboard
                </button>

            </header>


            {/* PROFILE INFORMATION */}

            <section className="settings-profile-card">

                <div className="settings-avatar">
                    {name.charAt(0).toUpperCase()}
                </div>

                <div>
                    <h2>{name}</h2>
                    <p>Employee Account</p>
                </div>

            </section>


            {/* EDIT PROFILE */}

            <section className="settings-details-card">

                <h2>Edit Profile</h2>

                <form onSubmit={handleProfileUpdate}>

                    <div className="settings-details-grid">

                        <div className="settings-field">
                            <label>Full Name</label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="settings-field">
                            <label>Employee ID</label>

                            <input
                                type="text"
                                value={user.employeeId || ""}
                                disabled
                            />
                        </div>

                        <div className="settings-field">
                            <label>Email Address</label>

                            <input
                                type="email"
                                value={user.email || ""}
                                disabled
                            />
                        </div>

                        <div className="settings-field">
                            <label>Account Role</label>

                            <input
                                type="text"
                                value={user.role || "Employee"}
                                disabled
                            />
                        </div>

                    </div>

                    {profileMessage && (
                        <p className="settings-success">
                            {profileMessage}
                        </p>
                    )}

                    {profileError && (
                        <p className="settings-error">
                            {profileError}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="settings-save-button"
                        disabled={profileLoading}
                    >
                        {profileLoading ? "Saving..." : "Save Profile"}
                    </button>

                </form>

            </section>


            {/* CHANGE PASSWORD */}

            <section className="settings-security-card">

                <h2>Change Password</h2>

                <form onSubmit={handlePasswordChange}>

                    <div className="settings-password-grid">

                        <div className="settings-field">
                            <label>Current Password</label>

                            <input
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter current password"
                                required
                            />
                        </div>

                        <div className="settings-field">
                            <label>New Password</label>

                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                minLength={8}
                                required
                            />
                        </div>

                        <div className="settings-field">
                            <label>Confirm New Password</label>

                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                minLength={8}
                                required
                            />
                        </div>

                    </div>

                    {passwordMessage && (
                        <p className="settings-success">
                            {passwordMessage}
                        </p>
                    )}

                    {passwordError && (
                        <p className="settings-error">
                            {passwordError}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="settings-save-button"
                        disabled={passwordLoading}
                    >
                        {passwordLoading ? "Updating..." : "Update Password"}
                    </button>

                </form>

            </section>

        </div>

    );

}

export default Settings;