import Groq from "groq-sdk";
import dotenv from "dotenv";
import { logger } from "../utils/logger.js";
dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function generateWithGroq(prompt) {
  logger.info("Calling Groq API...");
  const res = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: "You are an expert travel planner. Respond with valid JSON only inside ```json``` fences. No text outside." },
      { role: "user", content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 4096,
  });
  const text = res.choices[0]?.message?.content;
  if (!text) throw new Error("Groq returned empty response");
  logger.info(`Groq OK — ${res.usage?.total_tokens || "?"} tokens`);
  return text;
}
