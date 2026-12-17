import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockUser } = vi.hoisted(() => ({
  mockUser: {
    findOne: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock("../users/user.model.js", () => ({
  default: mockUser,
}));

vi.mock("bcrypt", () => ({
  default: {
    hash: vi.fn().mockResolvedValue("hashed-password"),
  },
}));

import bcrypt from "bcrypt";
import { register } from "./auth.controller.js";

const app = express();
app.use(express.json());
app.post("/register", register);
app.use((error, req, res, next) => {
  res.status(500).json({
    success: false,
    message: error.message,
  });
});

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

  it("creates a customer account and returns 201 for valid input", async () => {
    const response = await request(app)
      .post("/register")
      .send(validPayload);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      success: true,
      message: "Registration successful.",
      data: {
        user: {
          id: "user-123",
          name: "Test Customer",
          email: "customer@example.com",
          role: "customer",
          isEmailVerified: false,
        },
      },
    });
    expect(mockUser.findOne).toHaveBeenCalledWith({
      email: "customer@example.com",
    });
    expect(bcrypt.hash).toHaveBeenCalledWith("StrongPass123", 12);
    expect(mockUser.create).toHaveBeenCalledWith({
      name: "Test Customer",
      email: "customer@example.com",
      password: "hashed-password",
      role: "customer",
    });
    expect(response.body.data.user).not.toHaveProperty("password");
  });

  it("normalizes email addresses to lowercase", async () => {
    const response = await request(app)
      .post("/register")
      .send({ ...validPayload, email: "CUSTOMER@EXAMPLE.COM" });

    expect(response.status).toBe(201);
    expect(mockUser.findOne).toHaveBeenCalledWith({
      email: "customer@example.com",
    });
    expect(mockUser.create).toHaveBeenCalledWith(
      expect.objectContaining({ email: "customer@example.com" }),
    );
  });

  it("returns 409 when the email is already registered", async () => {
    mockUser.findOne.mockResolvedValue({ _id: "existing-user" });

    const response = await request(app)
      .post("/register")
      .send(validPayload);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Email is already registered.");
    expect(mockUser.create).not.toHaveBeenCalled();
    expect(bcrypt.hash).not.toHaveBeenCalled();
  });

  it("returns 409 when MongoDB reports a duplicate-key race", async () => {
    mockUser.create.mockRejectedValue({ code: 11000 });

    const response = await request(app)
      .post("/register")
      .send(validPayload);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Email is already registered.");
  });

  it("returns 400 for an invalid email", async () => {
    const response = await request(app)
      .post("/register")
      .send({ ...validPayload, email: "not-an-email" });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(mockUser.findOne).not.toHaveBeenCalled();
  });

  it("returns 400 when the password is shorter than eight characters", async () => {
    const response = await request(app)
      .post("/register")
      .send({ ...validPayload, password: "short" });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(mockUser.findOne).not.toHaveBeenCalled();
  });

  it("returns 400 when required fields are missing", async () => {
    const response = await request(app)
      .post("/register")
      .send({ email: validPayload.email });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(mockUser.findOne).not.toHaveBeenCalled();
  });

  it("does not allow clients to choose privileged fields such as role", async () => {
    const response = await request(app)
      .post("/register")
      .send({ ...validPayload, role: "admin" });

    expect(response.status).toBe(400);
    expect(mockUser.create).not.toHaveBeenCalled();
  });
});
