import express from "express";
import { apiLimiter } from "../middleware/rateLimiter.js";
import { validateItinerary } from "../middleware/validate.js";
import { generateWithGroq } from "../services/groqService.js";
import { generateWithGemini } from "../services/geminiService.js";
import { getCache, setCache, buildKey } from "../services/cacheService.js";
import { buildItineraryPrompt } from "../utils/promptBuilder.js";
import { logger } from "../utils/logger.js";

const router = express.Router();

router.post("/generate", apiLimiter, validateItinerary, async (req, res, next) => {
  try {
    const { destination, days, budget, currency = "USD", interests, travelStyle = "balanced", accommodation = "hotel", travelDates } = req.body;

    // Cache check
    const cacheKey = buildKey({ destination, days, budget, currency, interests, travelStyle, accommodation });
    const cached = getCache(cacheKey);
    if (cached) {
      logger.info(`Cache HIT for ${destination}`);
      return res.json({ success: true, itinerary: cached, cached: true });
    }

    const prompt = buildItineraryPrompt({ destination, days: +days, budget: +budget, currency, interests, travelStyle, accommodation, travelDates });
    const primary = process.env.PRIMARY_LLM || "groq";
    let raw;

    try {
      raw = primary === "gemini" ? await generateWithGemini(prompt) : await generateWithGroq(prompt);
    } catch (e) {
      logger.warn(`Primary (${primary}) failed: ${e.message} — trying fallback`);
      raw = primary === "gemini" ? await generateWithGroq(prompt) : await generateWithGemini(prompt);
    }

    const match = raw.match(/```json\n?([\s\S]*?)\n?```/) || raw.match(/(\{[\s\S]*\})/);
    if (!match) throw new Error("Invalid JSON from LLM");

    const itinerary = JSON.parse(match[1]);
    setCache(cacheKey, itinerary);
    logger.info(`Generated itinerary for ${destination} (${days}d)`);
    res.json({ success: true, itinerary, cached: false });
  } catch (err) {
    next(err);
  }
});

export default router;
