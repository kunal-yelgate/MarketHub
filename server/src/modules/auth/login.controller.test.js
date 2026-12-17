
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockUser, mockSession } = vi.hoisted(() => ({
  mockUser: {
    findOne: vi.fn(),
  },
  mockSession: {
    create: vi.fn(),
  },
}));

vi.mock("../users/user.model.js", () => ({
  default: mockUser,
}));

vi.mock("./session.model.js", () => ({
  default: mockSession,
}));

vi.mock("bcrypt", () => ({
  default: {
    compare: vi.fn(),
  },
}));

import bcrypt from "bcrypt";
import { loginUser } from "./login.controller.js";

const app = express();

app.use(express.json());
app.post("/login", loginUser);

app.use((error, req, res, next) => {
  res.status(500).json({
    success: false,
    message: error.message,
  });
});

const validPayload = {
  email: "customer@example.com",
  password: "StrongPass123",
};

const createMockUser = (overrides = {}) => ({
  _id: {
    toString: () => "user-123",
  },
  name: "Test Customer",
  email: "customer@example.com",
  password: "hashed-password",
  role: "customer",
  isEmailVerified: true,
  accountStatus: "active",
  lastLoginAt: null,
  save: vi.fn().mockResolvedValue(true),
  ...overrides,
});

describe("POST /login", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    process.env.JWT_ACCESS_SECRET = "test-access-secret";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret";

    bcrypt.compare.mockResolvedValue(true);

    mockUser.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue(createMockUser()),
    });

    mockSession.create.mockResolvedValue({});
  });

  it("rejects an unverified user without creating a session", async () => {
    const unverifiedUser = createMockUser({
      isEmailVerified: false,
    });

    mockUser.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue(unverifiedUser),
    });

    const response = await request(app)
      .post("/login")
      .send(validPayload);

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Please verify your email before logging in."
    );

    expect(mockSession.create).not.toHaveBeenCalled();
    expect(unverifiedUser.save).not.toHaveBeenCalled();

    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("allows a verified user to log in", async () => {
    const verifiedUser = createMockUser({
      isEmailVerified: true,
    });

    mockUser.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue(verifiedUser),
    });

    const response = await request(app)
      .post("/login")
      .send(validPayload);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.isEmailVerified).toBe(true);

    expect(mockSession.create).toHaveBeenCalledTimes(1);
    expect(verifiedUser.save).toHaveBeenCalledTimes(1);

    expect(response.headers["set-cookie"]).toBeDefined();
    expect(response.headers["set-cookie"]).toHaveLength(2);
  });

  it("rejects an incorrect password", async () => {
    bcrypt.compare.mockResolvedValue(false);

    const response = await request(app)
      .post("/login")
      .send(validPayload);

    expect(response.status).toBe(401);
    expect(mockSession.create).not.toHaveBeenCalled();
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("rejects a user who does not exist", async () => {
    mockUser.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue(null),
    });

    const response = await request(app)
      .post("/login")
      .send(validPayload);

    expect(response.status).toBe(401);
    expect(mockSession.create).not.toHaveBeenCalled();
  });
});
