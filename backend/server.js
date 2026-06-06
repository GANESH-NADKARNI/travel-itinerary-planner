import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import dotenv from "dotenv";
import { logger } from "./utils/logger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import itineraryRoutes from "./routes/itinerary.js";
import packingRoutes from "./routes/packing.js";
import chatRoutes from "./routes/chat.js";
import visionRoutes from "./routes/vision.js";          // ← NEW

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(compression());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "20mb" }));              // ← increased for base64 images
app.use(morgan("combined", { stream: { write: msg => logger.http(msg.trim()) } }));

app.use("/api/itinerary", itineraryRoutes);
app.use("/api/packing",   packingRoutes);
app.use("/api/chat",      chatRoutes);
app.use("/api/vision",    visionRoutes);               // ← NEW

app.get("/api/health", (_req, res) => res.json({
  status: "ok", version: "2.2.0",
  provider: process.env.PRIMARY_LLM || "groq",
  vision: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here",
  timestamp: new Date().toISOString(),
}));

app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`✈️  Travel Planner API v2.2`);
  logger.info(`🚀 http://localhost:${PORT}`);
  logger.info(`🤖 Primary  : ${process.env.PRIMARY_LLM || "groq"}`);
  logger.info(`🔄 Fallback : ${process.env.PRIMARY_LLM === "gemini" ? "groq" : "gemini"}`);
  logger.info(`💬 Chat     : /api/chat`);
  logger.info(`📷 Vision   : /api/vision/analyze`);
});
