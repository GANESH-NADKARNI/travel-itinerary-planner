import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { apiLimiter } from "../middleware/rateLimiter.js";
import { body, validationResult } from "express-validator";
import { logger } from "../utils/logger.js";

const router = express.Router();

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic"];

const validate = [
  body("image").notEmpty().withMessage("image (base64) is required"),
  body("mimeType").isIn(ALLOWED_TYPES).withMessage("Unsupported image type"),
  (req, res, next) => {
    const e = validationResult(req);
    if (!e.isEmpty()) return res.status(400).json({ success: false, errors: e.array() });
    next();
  },
];

router.post("/analyze", apiLimiter, validate, async (req, res, next) => {
  try {
    const { image, mimeType, question } = req.body;

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
      return res.status(400).json({
        success: false,
        error: "Gemini API key required for image analysis. Add GEMINI_API_KEY to backend/.env",
      });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = question?.trim() ||
      "Analyze this image carefully. Identify any symbols, inscriptions, carvings, ancient scripts, or text. " +
      "Translate them if possible and explain their cultural, historical, or religious meaning. " +
      "If it's a monument or artifact, describe what it represents.";

    const result = await model.generateContent([
      { inlineData: { data: image, mimeType } },
      prompt,
    ]);

    const reply = result.response.text();
    if (!reply) throw new Error("Gemini Vision returned empty response");

    logger.info(`Vision analysis complete (${mimeType}, prompt: "${prompt.slice(0, 50)}...")`);
    res.json({ success: true, reply });

  } catch (err) {
    logger.error(`Vision error: ${err.message}`);
    next(err);
  }
});

export default router;
