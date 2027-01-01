import { Command } from "@langchain/langgraph";
import express from "express";
import multer from "multer";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";

import cloudinary from "../config/cloudinary.js";
import { extractReceiptText } from "../utils/receiptExtractor.js";
import { getDB } from "../config/db.js";
import { createReimbursementGraph } from "../graph/reimbursementGraph.js";
import { verifyToken, authorizeRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// MULTER FILE FILTER
// ==========================================

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(null, false);
        cb(new Error("Only PDF, JPG, PNG and WEBP files are allowed"));
    }
};

// ==========================================
// MEMORY STORAGE - RECEIPT UPLOAD
// ==========================================

const memoryUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter
});

// ==========================================
// HELPER: UPLOAD RECEIPT TO CLOUDINARY
// ==========================================

function uploadReceiptToCloudinary(file) {

    return new Promise((resolve, reject) => {

        const isPDF = file.mimetype === "application/pdf";

        const resourceType = isPDF ? "raw" : "image";

        const extension = path.extname(file.originalname).toLowerCase();

        const publicId = `${randomUUID()}${extension}`;

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "expense-reimbursement/receipts",
                public_id: publicId,
                resource_type: resourceType
            },
            (error, result) => {

                if (error) {
                    return reject(error);
                }

                resolve(result);

            }
        );

        uploadStream.end(file.buffer);

    });

}

// ==========================================
// HELPER: DELETE CLOUDINARY RECEIPT
// ==========================================

async function deleteCloudinaryReceipt(receipt) {

    if (!receipt?.publicId || !receipt?.resourceType) {
        return;
    }

    try {

        await cloudinary.uploader.destroy(
            receipt.publicId,
            {
                resource_type: receipt.resourceType,
                invalidate: true
            }
        );

        console.log("Cloudinary receipt deleted successfully.");

    } catch (error) {

        console.error(
            "Unable to delete Cloudinary receipt:",
            error.message
        );

    }

}

// ==========================================
// API 1: RECEIPT PREVIEW
// EMPLOYEE ONLY
// ==========================================

router.post(
    "/receipt-preview",
    verifyToken,
    authorizeRole("employee"),
    memoryUpload.single("receipt"),

    async (req, res) => {

        try {

            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload a receipt"
                });
            }

            const result = await extractReceiptText(req.file);

            res.status(200).json({

                success: true,

                message: "Receipt processed successfully",

                fileName: req.file.originalname,

                fileType: req.file.mimetype,

                extractionMethod: result.extractionMethod,

                extractedText: result.extractedText

            });

        } catch (error) {

            console.error("Receipt Processing Error:", error);

            res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }
);

// ==========================================
// API 2: SUBMIT REIMBURSEMENT CLAIM
// EMPLOYEE ONLY
// ==========================================

router.post(
    "/submit",
    verifyToken,
    authorizeRole("employee"),
    memoryUpload.single("receipt"),

    async (req, res) => {

        let uploadedReceipt = null;

        try {

            console.log("\n--- New Reimbursement Claim Received ---");

            // STEP 1: CHECK RECEIPT

            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload a receipt"
                });
            }

            // STEP 2: GET AUTHENTICATED EMPLOYEE ID

            const employeeId = req.user.employeeId;

            const {
                expenseCategory,
                description,
                businessPurpose,
                claimedAmount,
                expenseDate
            } = req.body;

            // STEP 3: VALIDATE REQUIRED FIELDS

            if (
                !expenseCategory ||
                !description ||
                !businessPurpose ||
                !claimedAmount ||
                !expenseDate
            ) {

                return res.status(400).json({

                    success: false,

                    message: "All reimbursement details are required"

                });

            }

            const amount = Number(claimedAmount);

            if (!Number.isFinite(amount) || amount <= 0) {

                return res.status(400).json({

                    success: false,

                    message: "Claimed amount must be a valid positive number"

                });

            }

            // STEP 4: READ RECEIPT BUFFER

            console.log("\nReading uploaded receipt...");

            const receiptBuffer = req.file.buffer;

            // STEP 5: GENERATE RECEIPT FINGERPRINT

            const receiptHash = createHash("sha256")
                .update(receiptBuffer)
                .digest("hex");

            console.log("\nChecking for duplicate receipt...");

            // STEP 6: CHECK DUPLICATE RECEIPT

            const existingClaim = await getDB()
                .collection("reimbursements")
                .findOne({

                    employeeId,

                    receiptHash

                });

            if (existingClaim) {

                console.log("\nDuplicate receipt detected!");

                return res.status(409).json({

                    success: false,

                    message: "Duplicate receipt detected! You have already submitted this receipt."

                });

            }

            console.log("\nNo duplicate receipt found.");

            // STEP 7: EXTRACT RECEIPT TEXT

            console.log("\nExtracting receipt information...");

            const receiptResult = await extractReceiptText({

                ...req.file,

                buffer: receiptBuffer

            });

            // STEP 8: GENERATE UNIQUE THREAD ID

            const threadId = randomUUID();

            // STEP 9: PREPARE CLAIM DETAILS

            const claimDetails = {

                expenseCategory,

                description,

                businessPurpose,

                claimedAmount: amount,

                expenseDate

            };

            // STEP 10: INITIALIZE LANGGRAPH

            console.log("\nInitializing reimbursement workflow...");

            const graph = await createReimbursementGraph();

            // STEP 11: EXECUTE LANGGRAPH WORKFLOW

            console.log("\nExecuting reimbursement workflow...");

            const result = await graph.invoke(

                {

                    threadId,

                    employeeId,

                    receiptText: receiptResult.extractedText,

                    claimDetails,

                    retrievedPolicies: [],

                    validationResult: null,

                    managerDecision: null,

                    reimbursementStatus: "pending"

                },

                {

                    configurable: {

                        thread_id: threadId

                    }

                }

            );

            // STEP 12: UPLOAD RECEIPT TO CLOUDINARY

            console.log("\nUploading receipt to Cloudinary...");

            const cloudinaryResult = await uploadReceiptToCloudinary(
                req.file
            );

            uploadedReceipt = {

                publicId: cloudinaryResult.public_id,

                resourceType: cloudinaryResult.resource_type

            };

            console.log("\nReceipt uploaded to Cloudinary successfully!");

            // STEP 13: PREPARE MONGODB RECORD

            const db = getDB();

            const reimbursementRecord = {

                threadId,

                employeeId,

                claimDetails,

                receiptText: receiptResult.extractedText,

                fileName: req.file.originalname,

                storedFileName: cloudinaryResult.public_id,

                receiptUrl: cloudinaryResult.secure_url,

                cloudinaryPublicId: cloudinaryResult.public_id,

                cloudinaryResourceType: cloudinaryResult.resource_type,

                fileType: req.file.mimetype,

                fileSize: req.file.size,

                extractionMethod: receiptResult.extractionMethod,

                receiptHash,

                retrievedPolicies: result.retrievedPolicies,

                validationResult: result.validationResult,

                managerDecision: null,

                reimbursementStatus: result.reimbursementStatus,

                createdAt: new Date(),

                updatedAt: new Date()

            };

            // STEP 14: SAVE CLAIM IN MONGODB

            await db.collection("reimbursements").insertOne(
                reimbursementRecord
            );

            // STEP 15: SEND RESPONSE

            console.log("\nReimbursement claim submitted successfully!");

            res.status(201).json({

                success: true,

                message: result.__interrupt__
                    ? "Claim submitted successfully. Waiting for manager approval."
                    : "Reimbursement claim processed successfully.",

                threadId,

                employeeId,

                receiptUrl: reimbursementRecord.receiptUrl,

                validationResult: result.validationResult,

                reimbursementStatus: result.reimbursementStatus

            });

        } catch (error) {

            console.error("\nReimbursement Submission Error:", error);

            // Delete Cloudinary file if claim submission fails

            await deleteCloudinaryReceipt(uploadedReceipt);

            res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }
);

// ==========================================
// API 3: MANAGER APPROVAL / REJECTION
// MANAGER ONLY
// ==========================================

router.post(
    "/:threadId/decision",
    verifyToken,
    authorizeRole("manager"),

    async (req, res) => {

        try {

            console.log("\n--- Manager Decision Received ---");

            const { threadId } = req.params;

            const { decision, comments } = req.body;

            const managerId = req.user.employeeId;

            if (!["approved", "rejected"].includes(decision)) {

                return res.status(400).json({

                    success: false,

                    message: "Decision must be approved or rejected"

                });

            }

            const db = getDB();

            const reimbursement = await db
                .collection("reimbursements")
                .findOne({ threadId });

            if (!reimbursement) {

                return res.status(404).json({

                    success: false,

                    message: "Reimbursement claim not found"

                });

            }

            if (reimbursement.reimbursementStatus !== "pending") {

                return res.status(400).json({

                    success: false,

                    message: "This reimbursement claim has already been processed"

                });

            }

            console.log("\nResuming reimbursement workflow...");

            const graph = await createReimbursementGraph();

            const result = await graph.invoke(

                new Command({

                    resume: {

                        decision,

                        managerId,

                        comments: comments || ""

                    }

                }),

                {

                    configurable: {

                        thread_id: threadId

                    }

                }

            );

            await db.collection("reimbursements").updateOne(

                { threadId },

                {

                    $set: {

                        managerDecision: {

                            decision,

                            managerId,

                            comments: comments || "",

                            decisionDate: new Date()

                        },

                        reimbursementStatus: result.reimbursementStatus,

                        updatedAt: new Date()

                    }

                }

            );

            console.log("\nManager decision processed successfully!");

            res.status(200).json({

                success: true,

                message: `Reimbursement claim ${decision} successfully`,

                threadId,

                employeeId: reimbursement.employeeId,

                managerId,

                managerDecision: decision,

                reimbursementStatus: result.reimbursementStatus

            });

        } catch (error) {

            console.error("\nManager Decision Error:", error);

            res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }
);

// ==========================================
// API 4: GET REIMBURSEMENT CLAIMS
// EMPLOYEE: OWN CLAIMS ONLY
// MANAGER: ALL CLAIMS
// ==========================================

router.get(
    "/",
    verifyToken,

    async (req, res) => {

        try {

            console.log("\n--- Fetching Reimbursement Claims ---");

            const db = getDB();

            let filter = {};

            if (req.user.role === "employee") {

                filter = {

                    employeeId: req.user.employeeId

                };

            } else if (req.user.role !== "manager") {

                return res.status(403).json({

                    success: false,

                    message: "You are not authorized to view reimbursement claims."

                });

            }

            const reimbursements = await db
                .collection("reimbursements")
                .find(filter)
                .sort({ createdAt: -1 })
                .toArray();

            console.log(
                `${reimbursements.length} reimbursement claims retrieved!`
            );

            res.status(200).json({

                success: true,

                count: reimbursements.length,

                reimbursements

            });

        } catch (error) {

            console.error("\nFetching Reimbursements Error:", error);

            res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }
);

export default router;