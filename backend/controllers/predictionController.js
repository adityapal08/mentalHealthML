import axios from "axios";
import config from "../config/env.js";
import { FEATURE_SCHEMA } from "../models/featureSchema.js";

const mlClient = axios.create({
  baseURL: config.mlServiceUrl,
  timeout: config.mlServiceTimeoutMs,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getHealth = async (req, res, next) => {
  try {
    let mlHealth;

    try {
      const response = await mlClient.get("/health");
      mlHealth = {
        reachable: true,
        status: response.status,
        details: response.data,
      };
    } catch (error) {
      mlHealth = {
        reachable: false,
        error: error.code || error.message,
      };
    }

    return res.status(200).json({
      status: "ok",
      service: "student-mental-health-backend",
      timestamp: new Date().toISOString(),
      mlService: mlHealth,
    });
  } catch (error) {
    return next(error);
  }
};

export const predictMentalHealth = async (req, res, next) => {
  try {
    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student input data.",
        errors: { _body: "Request body must be a JSON object." },
      });
    }

    const errors = {};
    const sanitized = {};

    for (const [field, rules] of Object.entries(FEATURE_SCHEMA.numeric)) {
      const rawValue = body[field];

      if (rawValue === undefined || rawValue === null || rawValue === "") {
        errors[field] = `${rules.label} is required.`;
        continue;
      }

      const num = Number(rawValue);
      if (!Number.isFinite(num)) {
        errors[field] = `${rules.label} must be a valid number.`;
        continue;
      }

      if (rules.integer && !Number.isInteger(num)) {
        errors[field] = `${rules.label} must be a whole number.`;
        continue;
      }

      if (num < rules.min || num > rules.max) {
        errors[field] = `${rules.label} must be between ${rules.min} and ${rules.max}.`;
        continue;
      }

      sanitized[field] = num;
    }

    for (const [field, allowedValues] of Object.entries(FEATURE_SCHEMA.categorical)) {
      const rawValue = body[field];

      if (typeof rawValue !== "string" || !rawValue.trim()) {
        errors[field] = `${field} is required.`;
        continue;
      }

      const trimmed = rawValue.trim();
      if (!allowedValues.includes(trimmed)) {
        errors[field] = `${field} must be one of: ${allowedValues.join(", ")}.`;
        continue;
      }

      sanitized[field] = trimmed;
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid student input data.",
        errors,
      });
    }

    let mlResult;
    try {
      const response = await mlClient.post("/predict", sanitized);
      mlResult = response.data;
    } catch (error) {
      if (error.response) {
        const upstreamError = new Error(
          error.response.data?.detail || "ML service returned an error."
        );
        upstreamError.statusCode =
          error.response.status >= 500 ? 502 : error.response.status;
        upstreamError.details = error.response.data;
        return next(upstreamError);
      }

      if (error.code === "ECONNABORTED") {
        const timeoutError = new Error("ML service request timed out.");
        timeoutError.statusCode = 504;
        return next(timeoutError);
      }

      const connectionError = new Error(
        "Unable to connect to the Python ML service. Ensure it is running."
      );
      connectionError.statusCode = 503;
      return next(connectionError);
    }

    return res.status(200).json({
      success: true,
      prediction: mlResult.predicted_mental_health_score,
      score_scale: mlResult.score_scale || { min: 1, max: 10 },
      interpretation: mlResult.interpretation,
      model: mlResult.model || "RandomForestRegressor Pipeline",
    });
  } catch (error) {
    return next(error);
  }
};
