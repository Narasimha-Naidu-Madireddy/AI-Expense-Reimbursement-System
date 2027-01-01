import { PDFParse } from "pdf-parse";
import { createWorker } from "tesseract.js";

// Extract text from PDF receipts
async function extractPDFText(buffer) {

    const parser = new PDFParse({
        data: buffer
    });

    try {

        const result = await parser.getText();

        return result.text.trim();

    } finally {

        await parser.destroy();

    }
}


// Extract text from image receipts
async function extractImageText(buffer) {

    const worker = await createWorker("eng");

    try {

        const result = await worker.recognize(buffer);

        return result.data.text.trim();

    } finally {

        await worker.terminate();

    }
}


// Main receipt extraction function
export async function extractReceiptText(file) {

    if (!file) {
        throw new Error("Receipt file is required");
    }

    let extractedText = "";
    let extractionMethod = "";

    if (file.mimetype === "application/pdf") {

        extractedText = await extractPDFText(file.buffer);

        extractionMethod = "PDF Text Extraction";

    }

    else if (file.mimetype.startsWith("image/")) {

        const allowedImages = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedImages.includes(file.mimetype)) {
            throw new Error("Unsupported image format");
        }

        extractedText = await extractImageText(file.buffer);

        extractionMethod = "OCR";

    }

    else {

        throw new Error(
            "Only PDF, JPG, PNG and WEBP files are supported"
        );

    }

    if (!extractedText) {
        throw new Error(
            "No readable text found in the receipt"
        );
    }

    return {
        extractedText,
        extractionMethod
    };

}