import { body, validationResult } from "express-validator";

export const validateItinerary = [
  body("destination").trim().notEmpty().isLength({ max: 100 }).withMessage("Destination required (max 100 chars)"),
  body("days").isInt({ min: 1, max: 14 }).withMessage("Days must be 1–14"),
  body("budget").isFloat({ min: 1 }).withMessage("Budget must be positive"),
  body("interests").isArray({ min: 1 }).withMessage("Select at least one interest"),
  body("currency").optional().isLength({ min: 3, max: 3 }),
  _check,
];

export const validatePacking = [
  body("destination").trim().notEmpty().withMessage("Destination required"),
  body("days").isInt({ min: 1, max: 14 }),
  body("interests").isArray({ min: 1 }),
  _check,
];

function _check(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, errors: errors.array() });
  next();
}
