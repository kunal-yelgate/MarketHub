
import express from "express";
import request from "supertest";
import { createHash } from "node:crypto";
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const { mockUser, mockSendVerificationEmail } = vi.hoisted(() => ({
  mockUser: {
    findOne: vi.fn(),
  },
  mockSendVerificationEmail: vi.fn(),
}));

vi.mock("../users/user.model.js", () => ({
  default: mockUser,
}));

vi.mock("./email.service.js", () => ({
  sendVerificationEmail: mockSendVerificationEmail,
}));

import { resendVerificationEmail } from "./resend-verification.controller.js";

const app = express();
app.use(express.json());

app.post("/resend-verification", resendVerificationEmail);

app.use((error, req, res, next) => {
  res.status(500).json({
    success: false,
    message: error.message,
  });
});

const validPayload = {
  email: "customer@example.com",
};

const genericMessage =
  "If an unverified account exists for this email, a verification link will be sent.";

const createUnverifiedUser = () => ({
  _id: "user-123",
  email: "customer@example.com",
  isEmailVerified: false,
  accountStatus: "active",
  emailVerificationTokenHash: "old-token-hash",
  emailVerificationExpiresAt: new Date(),
  save: vi.fn().mockResolvedValue(true),
});

describe("POST /resend-verification", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockSendVerificationEmail.mockResolvedValue({
      id: "test-email-id",
    });
  });

  it("generates and sends a new verification token", async () => {
    const user = createUnverifiedUser();

    mockUser.findOne.mockResolvedValue(user);

    const response = await request(app)
      .post("/resend-verification")
      .send(validPayload);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(genericMessage);

    expect(mockUser.findOne).toHaveBeenCalledWith({
      email: "customer@example.com",
    });

    expect(user.save).toHaveBeenCalledOnce();

    expect(user.emailVerificationTokenHash).not.toBe(
      "old-token-hash"
    );

    expect(user.emailVerificationTokenHash).toMatch(/^[a-f0-9]{64}$/);

    expect(user.emailVerificationExpiresAt.getTime()).toBeGreaterThan(
      Date.now()
    );

    expect(mockSendVerificationEmail).toHaveBeenCalledOnce();

    const emailArguments = mockSendVerificationEmail.mock.calls[0][0];

    expect(emailArguments.to).toBe("customer@example.com");

    const expectedHash = createHash("sha256")
      .update(emailArguments.token)
      .digest("hex");

    expect(user.emailVerificationTokenHash).toBe(expectedHash);
  });

  it("returns a generic response when the account does not exist", async () => {
    mockUser.findOne.mockResolvedValue(null);

    const response = await request(app)
      .post("/resend-verification")
      .send(validPayload);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericMessage);
    expect(mockSendVerificationEmail).not.toHaveBeenCalled();
  });

  it("returns a generic response for an already verified account", async () => {
    mockUser.findOne.mockResolvedValue({
      isEmailVerified: true,
      accountStatus: "active",
    });

    const response = await request(app)
      .post("/resend-verification")
      .send(validPayload);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericMessage);
    expect(mockSendVerificationEmail).not.toHaveBeenCalled();
  });

  it("returns a generic response for an inactive account", async () => {
    mockUser.findOne.mockResolvedValue({
      isEmailVerified: false,
      accountStatus: "suspended",
    });

    const response = await request(app)
      .post("/resend-verification")
      .send(validPayload);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericMessage);
    expect(mockSendVerificationEmail).not.toHaveBeenCalled();
  });

  it("rejects an invalid email address", async () => {
    const response = await request(app)
      .post("/resend-verification")
      .send({
        email: "invalid-email",
      });

    expect(response.status).toBe(400);
    expect(mockUser.findOne).not.toHaveBeenCalled();
    expect(mockSendVerificationEmail).not.toHaveBeenCalled();
  });

 
it("preserves the existing token when email delivery fails", async () => {
  const user = createUnverifiedUser();

  const originalTokenHash = user.emailVerificationTokenHash;
  const originalExpiry = user.emailVerificationExpiresAt;

  mockUser.findOne.mockResolvedValue(user);

  mockSendVerificationEmail.mockRejectedValue(
    new Error("Resend service unavailable")
  );

  const consoleErrorSpy = vi
    .spyOn(console, "error")
    .mockImplementation(() => {});

  try {
    const response = await request(app)
      .post("/resend-verification")
      .send(validPayload);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(genericMessage);

    // Existing verification credentials must remain unchanged.
    expect(user.emailVerificationTokenHash).toBe(originalTokenHash);
    expect(user.emailVerificationExpiresAt).toBe(originalExpiry);

    // Database must not be updated when email delivery fails.
    expect(user.save).not.toHaveBeenCalled();
  } finally {
    consoleErrorSpy.mockRestore();
  }
 });
});
