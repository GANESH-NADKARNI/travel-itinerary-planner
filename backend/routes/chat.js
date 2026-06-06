import express from "express";
import { apiLimiter } from "../middleware/rateLimiter.js";
import { body, validationResult } from "express-validator";
import { generateWithGroq } from "../services/groqService.js";
import { generateWithGemini } from "../services/geminiService.js";
import { buildChatSystemPrompt } from "../utils/chatPrompt.js";
import { logger } from "../utils/logger.js";

const router = express.Router();

const validate = [
  body("messages").isArray({ min: 1 }),
  body("messages.*.role").isIn(["user", "assistant"]),
  body("messages.*.content").isString().notEmpty(),
  (req, res, next) => {
    const e = validationResult(req);
    if (!e.isEmpty()) return res.status(400).json({ success: false, errors: e.array() });
    next();
  },
];

router.post("/", apiLimiter, validate, async (req, res, next) => {
  try {
    const { messages, itineraryContext } = req.body;

    // Keep last 10 messages to stay within token limits
    const history = messages.slice(-10);
    const systemPrompt = buildChatSystemPrompt(itineraryContext || null);

    const primary = process.env.PRIMARY_LLM || "groq";
    let reply;

    const callGroq = async () => {
      const Groq = (await import("groq-sdk")).default;
      const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
      const res = await groq.chat.completions.create({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: systemPrompt }, ...history],
        temperature: 0.75,
        max_tokens: 512,
      });
      return res.choices[0]?.message?.content;
    };

    const callGemini = async () => {
      const { GoogleGenerativeAI } = await import("@google/generative-ai");
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || "gemini-1.5-flash", systemInstruction: systemPrompt });
      // Convert to Gemini format
      const geminiHistory = history.slice(0, -1).map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
      const lastMsg = history[history.length - 1].content;
      const chat = model.startChat({ history: geminiHistory });
      const result = await chat.sendMessage(lastMsg);
      return result.response.text();
    };

    try {
      reply = primary === "gemini" ? await callGemini() : await callGroq();
    } catch (e) {
      logger.warn(`Chat primary (${primary}) failed: ${e.message} — falling back`);
      reply = primary === "gemini" ? await callGroq() : await callGemini();
    }

    if (!reply) throw new Error("Empty response from LLM");
    logger.info(`Chat response generated (${reply.length} chars)`);
    res.json({ success: true, reply });
  } catch (err) {
    next(err);
  }
});

export default router;
