import { logger } from "../utils/logger.js";

export function errorHandler(err, req, res, _next) {
  logger.error(`${err.status || 500} — ${err.message}`);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || "Internal server error",
  });
}
