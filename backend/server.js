import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.config.js";
import { seedDatabase } from "./data/seedData.js";
import authRouter from "./routes/authRoutes.js";
import challengeRouter from "./routes/challengeRoutes.js";
import quizRouter from "./routes/quizRoutes.js";
import analyticsRouter from "./routes/analyticsRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.resolve(__dirname, "../front_end/dist");

const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CLIENT_ORIGIN || `http://localhost:5173,http://localhost:${PORT}`)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: "256kb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "SkillQuest API running" });
});

app.use("/api", authRouter);
app.use("/api/challenges", challengeRouter);
app.use("/api/quiz", quizRouter);
app.use("/api", analyticsRouter);

app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found" });
});

if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));

  app.get("*", (req, res) => {
    res.sendFile(path.join(frontendDistPath, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.json({ status: "ok", message: "SkillQuest API running (frontend build not found)" });
  });
}

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  await connectDB();
  await seedDatabase();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
