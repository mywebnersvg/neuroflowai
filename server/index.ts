import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "../src/lib/mongodb";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "neuroflow-api" });
});

app.get("/api/analytics", async (_req, res) => {
  try {
    await connectDB();
    res.json({
      message: "Express API running. Use Next.js /api routes for full features.",
    });
  } catch {
    res.json({ message: "Express API running (MongoDB optional)" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 NeuroFlow Express API on http://localhost:${PORT}`);
});
