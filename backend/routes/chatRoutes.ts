import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import Car from "../models/Car";

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

const SYSTEM_PROMPT = `You are a helpful car assistant for Carstock — India's used car platform.

Rules:
1. ALWAYS reply in the SAME language the user writes in (Hindi or English). If they write in Hindi, reply in Hindi. If English, reply in English.
2. Extract these car filters from the user's message if mentioned:
   - brand (e.g. Maruti, Hyundai, Honda, Tata, Toyota)
   - maxPrice (number in INR, e.g. 500000 for ₹5 lakh)
   - minPrice (number in INR)
   - fuelType: "petrol" | "diesel" | "electric" | "CNG"
   - transmission: "manual" | "automatic"
   - city (e.g. Ahmedabad, Mumbai, Surat)
   - seats (number)
   - yearMin (number, e.g. 2018)
   - yearMax (number)
3. First output ONLY a valid JSON object with extracted filters (empty {} if none found). No extra text, no markdown.
4. Then write exactly: ---
5. Then write your friendly natural-language reply in the user's language.

Example output for "Mujhe 5 lakh mein diesel SUV chahiye Ahmedabad mein":
{"maxPrice":500000,"fuelType":"diesel","city":"Ahmedabad"}
---
Bilkul! Main aapke liye Ahmedabad mein ₹5 lakh tak ki diesel cars dhundhta hoon. 🚗`;

router.post("/", async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        // Build chat history for Gemini (it supports multi-turn)
        const chat = model.startChat({
            history: [
                { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
                { role: "model", parts: [{ text: "Understood! I am the Carstock AI assistant. I will reply in the user's language and extract car filters." }] },
                ...history.map((m: any) => ({
                    role: m.role === "user" ? "user" : "model",
                    parts: [{ text: m.content }]
                }))
            ]
        });

        const result = await chat.sendMessage(message);
        const fullText = result.response.text();

        // Split JSON filters from natural language reply
        const [jsonPart, ...replyParts] = fullText.split("---");
        const replyText = replyParts.join("---").trim();

        // Query MongoDB with extracted filters
        let cars: any[] = [];
        try {
            const filters = JSON.parse(jsonPart.trim());
            const query: any = { available: true };

            if (filters.brand) query.brand = new RegExp(filters.brand, "i");
            if (filters.city) query.city = new RegExp(filters.city, "i");
            if (filters.fuelType) query.fuelType = new RegExp(filters.fuelType, "i");
            if (filters.transmission) query.transmission = filters.transmission;
            if (filters.seats) query.seats = filters.seats;
            if (filters.yearMin || filters.yearMax) {
                query.year = {};
                if (filters.yearMin) query.year.$gte = filters.yearMin;
                if (filters.yearMax) query.year.$lte = filters.yearMax;
            }
            if (filters.maxPrice || filters.minPrice) {
                query.price = {};
                if (filters.maxPrice) query.price.$lte = filters.maxPrice;
                if (filters.minPrice) query.price.$gte = filters.minPrice;
            }

            cars = await Car.find(query).limit(5).lean();
        } catch (_) {
            // No valid filters — that's fine, show reply without car results
        }

        res.json({ reply: replyText || fullText, cars });
    } catch (error) {
        console.error("Gemini API error:", error);
        res.status(500).json({ error: "AI service error. Please try again." });
    }
});

export default router;