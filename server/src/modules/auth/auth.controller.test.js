
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock database methods so tests don't need a real MongoDB connection.
const { mockUser } = vi.hoisted(() => ({
  mockUser: {
    findOne: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock("../users/user.model.js", () => ({
  default: mockUser,
}));

// Mock bcrypt so we can verify password hashing.
vi.mock("bcrypt", () => ({
  default: {
    hash: vi.fn().mockResolvedValue("hashed-password"),
  },
}));

// Mock email service so tests don't send real emails.
vi.mock("./email.service.js", () => ({
  sendVerificationEmail: vi.fn().mockResolvedValue({
    id: "test-email-id",
  }),
}));

import bcrypt from "bcrypt";
import { register } from "./auth.controller.js";

// Create a small Express application for testing.
const app = express();
app.use(express.json());

app.post("/register", register);

app.use((error, req, res, next) => {
  res.status(500).json({
    success: false,
    message: error.message,
  });
});

// Reusable registration data.
const validPayload = {
  name: "Test Customer",
  email: "customer@example.com",
  password: "StrongPass123",
};

const createdUser = {
  _id: "user-123",
  name: "Test Customer",
  email: "customer@example.com",
  role: "customer",
  isEmailVerified: false,
  password: "hashed-password",
};

describe("POST /register", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    bcrypt.hash.mockResolvedValue("hashed-password");
    mockUser.findOne.mockResolvedValue(null);
    mockUser.create.mockResolvedValue(createdUser);
  });

  it("creates a customer account with valid input", async () => {
    const response = await request(app)
      .post("/register")
      .send(validPayload);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);

    expect(response.body.data.user).toMatchObject({
      id: "user-123",
      name: "Test Customer",
      email: "customer@example.com",
      role: "customer",
      isEmailVerified: false,
    });

    expect(bcrypt.hash).toHaveBeenCalledWith(
      "StrongPass123",
      12
    );

    expect(mockUser.create).toHaveBeenCalledWith(
  expect.objectContaining({
        name: "Test Customer",
        email: "customer@example.com",
        password: "hashed-password",
        role: "customer",
        isEmailVerified: false,
        emailVerificationTokenHash: expect.any(String),
        emailVerificationExpiresAt: expect.any(Date),
    })
   );

    expect(response.body.data.user).not.toHaveProperty("password");
  });

  it("converts email addresses to lowercase", async () => {
    const response = await request(app)
      .post("/register")
      .send({
        ...validPayload,
        email: "CUSTOMER@EXAMPLE.COM",
      });

    expect(response.status).toBe(201);

    expect(mockUser.findOne).toHaveBeenCalledWith({
      email: "customer@example.com",
    });
  });

  it("rejects an already registered email", async () => {
    mockUser.findOne.mockResolvedValue({
      _id: "existing-user",
    });

    const response = await request(app)
      .post("/register")
      .send(validPayload);

    expect(response.status).toBe(409);
    expect(mockUser.create).not.toHaveBeenCalled();
  });

  it("handles duplicate email database errors", async () => {
    mockUser.create.mockRejectedValue({ code: 11000 });

    const response = await request(app)
      .post("/register")
      .send(validPayload);

    expect(response.status).toBe(409);
  });

  it("rejects an invalid email", async () => {
    const response = await request(app)
      .post("/register")
      .send({
        ...validPayload,
        email: "invalid-email",
      });

    expect(response.status).toBe(400);
    expect(mockUser.findOne).not.toHaveBeenCalled();
  });

  it("rejects a password shorter than eight characters", async () => {
    const response = await request(app)
      .post("/register")
      .send({
        ...validPayload,
        password: "short",
      });

    expect(response.status).toBe(400);
    expect(mockUser.findOne).not.toHaveBeenCalled();
  });

  it("rejects missing required fields", async () => {
    const response = await request(app)
      .post("/register")
      .send({
        email: validPayload.email,
      });

    expect(response.status).toBe(400);
    expect(mockUser.findOne).not.toHaveBeenCalled();
  });

  it("does not allow a client to register as admin", async () => {
    const response = await request(app)
      .post("/register")
      .send({
        ...validPayload,
        role: "admin",
      });

    expect(response.status).toBe(400);
    expect(mockUser.create).not.toHaveBeenCalled();
  });
});
