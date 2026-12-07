import express from "express";
import cors from "cors";
import config from "./config/env.js";
import predictionRoutes from "./routes/predictionRoutes.js";

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g. curl, server-to-server) or configured frontend origins.
      if (!origin || config.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error(`Origin ${origin} is not allowed by CORS`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Student Mental Health Prediction API",
    endpoints: {
      health: "GET /api/health",
      predict: "POST /api/predict",
    },
  });
});

app.use("/api", predictionRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || (err.type === "entity.parse.failed" ? 400 : 500);
  const message =
    err.type === "entity.parse.failed"
      ? "Malformed JSON request body."
      : err.message || "Internal server error.";

  if (config.nodeEnv !== "test") {
    console.error(`[Backend Error ${statusCode}]:`, message);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
  });
});

app.listen(config.port, () => {
  console.log(`Express backend running on http://localhost:${config.port}`);
  console.log(`Allowed CORS origins: ${config.allowedOrigins.join(", ")}`);
  console.log(`Target Python ML service: ${config.mlServiceUrl}`);
});

export default app;
