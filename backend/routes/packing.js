import express from "express";
import { apiLimiter } from "../middleware/rateLimiter.js";
import { validatePacking } from "../middleware/validate.js";
import { generateWithGroq } from "../services/groqService.js";
import { generateWithGemini } from "../services/geminiService.js";
import { getCache, setCache, buildKey } from "../services/cacheService.js";
import { buildPackingPrompt } from "../utils/packingPrompt.js";
import { logger } from "../utils/logger.js";

const router = express.Router();

router.post("/generate", apiLimiter, validatePacking, async (req, res, next) => {
  try {
    const { destination, days, interests, travelStyle = "balanced", accommodation = "hotel" } = req.body;
    const cacheKey = "pack_" + buildKey({ destination, days, interests });
    const cached = getCache(cacheKey);
    if (cached) return res.json({ success: true, packing: cached, cached: true });

    const prompt = buildPackingPrompt({ destination, days, interests, travelStyle, accommodation });
    const primary = process.env.PRIMARY_LLM || "groq";
    let raw;

    try {
      raw = primary === "gemini" ? await generateWithGemini(prompt) : await generateWithGroq(prompt);
    } catch (e) {
      raw = primary === "gemini" ? await generateWithGroq(prompt) : await generateWithGemini(prompt);
    }

    const match = raw.match(/```json\n?([\s\S]*?)\n?```/) || raw.match(/(\{[\s\S]*\})/);
    if (!match) throw new Error("Invalid JSON from LLM");

    const packing = JSON.parse(match[1]);
    setCache(cacheKey, packing);
    logger.info(`Generated packing list for ${destination}`);
    res.json({ success: true, packing, cached: false });
  } catch (err) {
    next(err);
  }
});

export default router;
