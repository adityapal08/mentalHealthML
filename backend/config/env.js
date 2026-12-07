import dotenv from "dotenv";

dotenv.config();

const parseAllowedOrigins = (value) => {
  if (!value) {
    return ["http://localhost:3000"];
  }
  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  allowedOrigins: parseAllowedOrigins(process.env.FRONTEND_URL),
  mlServiceUrl: (process.env.ML_SERVICE_URL || "http://127.0.0.1:8000").replace(/\/+$/, ""),
  mlServiceTimeoutMs: Number(process.env.ML_SERVICE_TIMEOUT_MS) || 10000,
};

export default config;
