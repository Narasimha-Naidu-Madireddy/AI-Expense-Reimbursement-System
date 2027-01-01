import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectDB, getDB, mongoClient } from "../config/db.js";

dotenv.config();

async function createManager() {
    try {
        await connectDB();

        const db = getDB();

        const email = process.env.MANAGER_EMAIL?.toLowerCase().trim();
        const password = process.env.MANAGER_PASSWORD;

        if (!email || !password) {
            throw new Error("Manager credentials are missing from .env");
        }

        const existingManager = await db.collection("users").findOne({
            email
        });

        if (existingManager) {
            console.log("Manager account already exists!");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const manager = {
            name: "System Manager",
            employeeId: "MANAGER001",
            email,
            password: hashedPassword,
            role: "manager",
            createdAt: new Date()
        };

        await db.collection("users").insertOne(manager);

        console.log("Manager account created successfully!");
        console.log("Manager Email:", email);
        console.log("Manager ID: MANAGER001");

    } catch (error) {
        console.error("Manager Creation Failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoClient.close();
    }
}

createManager();