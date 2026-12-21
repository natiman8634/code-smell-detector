import "dotenv/config";
import express from "express";
import cors from "cors";
import { analyzeCode } from "./analyzer/index.js";
import { suggestRefactoring } from "./ai/refactor.js";

const app = express();
const PORT = 5000;

const allowedOrigins = new Set(
  ["http://localhost:5173", ...(process.env.FRONTEND_URL ?? "").split(",")]
    .map((origin) => origin.trim())
    .filter(Boolean),
);

const apiCors = cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  },
});

app.use(express.json({ limit: "1mb" }));

app.use("/api/analyze", apiCors);
app.use("/api/refactor", apiCors);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Code Smell Detector API is running" });
});

app.post("/api/analyze", (req, res) => {
  const { code } = req.body as { code?: unknown };

  if (typeof code !== "string" || !code.trim()) {
    res.status(400).json({ error: "Please provide non-empty source code to analyze." });
    return;
  }

  try {
    const result = analyzeCode(code);
    res.json(result);
  } catch (err) {
    console.error("Analysis failed:", err);
    res.status(500).json({ error: "Failed to analyze source code." });
  }
});

app.post("/api/refactor", async (req, res) => {
  const { code, smellType, message, line } = req.body as {
    code?: unknown;
    smellType?: unknown;
    message?: unknown;
    line?: unknown;
  };

  if (
    typeof code !== "string" ||
    !code.trim() ||
    typeof smellType !== "string" ||
    typeof message !== "string" ||
    typeof line !== "number"
  ) {
    res.status(400).json({ error: "Invalid refactor request payload." });
    return;
  }

  try {
    const suggestion = await suggestRefactoring({
      code,
      smellType,
      message,
      line,
    });
    res.json(suggestion);
  } catch (err) {
    console.error("Refactoring failed:", err);
    const msg = err instanceof Error ? err.message : "Failed to generate refactoring.";
    res.status(500).json({ error: msg });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
