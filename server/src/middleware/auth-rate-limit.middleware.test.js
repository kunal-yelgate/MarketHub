
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import express from "express";
import request from "supertest";

import { loginLimiter } from "./auth-rate-limit.middleware.js";

describe("Login rate limiter", () => {
  let app;

  beforeEach(() => {
    vi.useFakeTimers();

    app = express();

    app.use(loginLimiter);

    app.post("/login-test", (req, res) => {
      res.status(200).json({
        success: true,
      });
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows 5 requests and blocks the 6th request", async () => {
    for (let i = 0; i < 5; i++) {
      const response = await request(app).post("/login-test");

      expect(response.status).toBe(200);
    }

    const blockedResponse = await request(app).post("/login-test");

    expect(blockedResponse.status).toBe(429);
    expect(blockedResponse.body.success).toBe(false);
    expect(blockedResponse.body.message).toContain(
      "Too many login attempts"
    );
  });
});
