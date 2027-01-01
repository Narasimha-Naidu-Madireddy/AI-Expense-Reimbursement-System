import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";

import { getDB } from "../config/db.js";
import {
    verifyToken,
    authorizeRole
} from "../middleware/authMiddleware.js";

const router = express.Router();


// ==========================================
// EMPLOYEE REGISTRATION
// ==========================================

router.post("/register", async (req, res) => {
    try {
        const { name, employeeId, email, password } = req.body;

        if (!name || !employeeId || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const db = getDB();

        const existingUser = await db.collection("users").findOne({
            $or: [
                { email: email.toLowerCase().trim() },
                { employeeId: employeeId.trim() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email or Employee ID already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = {
            name: name.trim(),
            employeeId: employeeId.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: "employee",
            createdAt: new Date()
        };

        await db.collection("users").insertOne(newUser);

        res.status(201).json({
            success: true,
            message: "Employee registered successfully!"
        });

    } catch (error) {
        console.error("Registration Error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
});


// ==========================================
// USER LOGIN
// ==========================================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const db = getDB();

        const user = await db.collection("users").findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing in .env");
        }

        const token = jwt.sign(
            {
                userId: user._id.toString(),
                employeeId: user.employeeId,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                name: user.name,
                employeeId: user.employeeId,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});


// ==========================================
// GET LOGGED-IN USER
// ==========================================

router.get("/me", verifyToken, async (req, res) => {
    try {

        const user = await getDB().collection("users").findOne(
            { _id: new ObjectId(req.user.userId) },
            { projection: { password: 0 } }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            user: {
                name: user.name,
                employeeId: user.employeeId,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        console.error("Get User Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch user details."
        });

    }
});


// ==========================================
// UPDATE EMPLOYEE PROFILE
// ==========================================

router.put(
    "/profile",
    verifyToken,
    authorizeRole("employee"),
    async (req, res) => {

        try {

            const { name } = req.body;

            if (!name || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Employee name is required."
                });
            }

            const updatedName = name.trim();

            if (updatedName.length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot exceed 100 characters."
                });
            }

            const db = getDB();

            const result = await db.collection("users").updateOne(
                { _id: new ObjectId(req.user.userId) },
                {
                    $set: {
                        name: updatedName,
                        updatedAt: new Date()
                    }
                }
            );

            if (result.matchedCount === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Employee account not found."
                });
            }

            res.status(200).json({
                success: true,
                message: "Profile updated successfully!",
                user: {
                    name: updatedName,
                    employeeId: req.user.employeeId
                }
            });

        } catch (error) {

            console.error("Profile Update Error:", error);

            res.status(500).json({
                success: false,
                message: "Unable to update profile."
            });

        }

    }
);


// ==========================================
// CHANGE EMPLOYEE PASSWORD
// ==========================================

router.put(
    "/change-password",
    verifyToken,
    authorizeRole("employee"),
    async (req, res) => {

        try {

            const {
                currentPassword,
                newPassword,
                confirmPassword
            } = req.body;

            if (!currentPassword || !newPassword || !confirmPassword) {
                return res.status(400).json({
                    success: false,
                    message: "All password fields are required."
                });
            }

            if (newPassword.length < 8) {
                return res.status(400).json({
                    success: false,
                    message: "New password must contain at least 8 characters."
                });
            }

            if (newPassword !== confirmPassword) {
                return res.status(400).json({
                    success: false,
                    message: "New passwords do not match."
                });
            }

            if (currentPassword === newPassword) {
                return res.status(400).json({
                    success: false,
                    message: "New password must be different from current password."
                });
            }

            const db = getDB();

            const user = await db.collection("users").findOne({
                _id: new ObjectId(req.user.userId)
            });

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Employee account not found."
                });
            }

            const isPasswordValid = await bcrypt.compare(
                currentPassword,
                user.password
            );

            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: "Current password is incorrect."
                });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 12);

            await db.collection("users").updateOne(
                { _id: new ObjectId(req.user.userId) },
                {
                    $set: {
                        password: hashedPassword,
                        passwordUpdatedAt: new Date()
                    }
                }
            );

            res.status(200).json({
                success: true,
                message: "Password changed successfully!"
            });

        } catch (error) {

            console.error("Password Change Error:", error);

            res.status(500).json({
                success: false,
                message: "Unable to change password."
            });

        }

    }
);


export default router;