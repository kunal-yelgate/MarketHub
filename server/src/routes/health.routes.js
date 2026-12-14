
import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/", (req, res) => {
  const databaseStates = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  res.status(200).json({
    success: true,
    message: "MarketHub API is running.",
    data: {
      api: "healthy",
      database: databaseStates[mongoose.connection.readyState] ?? "unknown",
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
