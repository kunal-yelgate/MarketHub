
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";

const { mockUser } = vi.hoisted(() => ({
  mockUser: {
    findOneAndUpdate: vi.fn(),
  },
}));

vi.mock("../users/user.model.js", () => ({
  default: mockUser,
}));

import { verifyEmail } from "./verify-email.controller.js";

const app = express();

app.use(express.json());
app.post("/verify-email", verifyEmail);

app.use((error, req, res, next) => {
  res.status(500).json({
    success: false,
    message: error.message,
  });
});

const rawToken = "valid-test-verification-token";

const tokenHash = createHash("sha256")
  .update(rawToken)
  .digest("hex");

const mockVerifiedUser = {
  isEmailVerified: true,
  emailVerificationTokenHash: null,
  emailVerificationExpiresAt: null,
};

const expectedUpdate = {
  $set: {
    isEmailVerified: true,
    emailVerificationTokenHash: null,
    emailVerificationExpiresAt: null,
  },
};

describe("POST /verify-email", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUser.findOneAndUpdate.mockResolvedValue(mockVerifiedUser);
  });

  it("verifies an account with a valid token", async () => {
    const response = await request(app)
      .post("/verify-email")
      .send({ token: rawToken });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      "Email verified successfully. You can now log in."
    );

    expect(mockUser.findOneAndUpdate).toHaveBeenCalledWith(
      {
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: {
          $gt: expect.any(Date),
        },
        isEmailVerified: false,
      },
      expectedUpdate,
      {
        new: true,
        runValidators: true,
      }
    );
  });

  it("rejects an invalid or expired token", async () => {
    mockUser.findOneAndUpdate.mockResolvedValue(null);

    const response = await request(app)
      .post("/verify-email")
      .send({ token: "invalid-token" });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);

    expect(mockUser.findOneAndUpdate).toHaveBeenCalledOnce();
  });

  it("rejects a missing token", async () => {
    const response = await request(app)
      .post("/verify-email")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);

    expect(mockUser.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("does not allow a verification token to be reused", async () => {
    // First request consumes the token successfully.
    mockUser.findOneAndUpdate
      .mockResolvedValueOnce(mockVerifiedUser)
      .mockResolvedValueOnce(null);

    const firstResponse = await request(app)
      .post("/verify-email")
      .send({ token: rawToken });

    expect(firstResponse.status).toBe(200);

    // Second request cannot find the already-consumed token.
    const secondResponse = await request(app)
      .post("/verify-email")
      .send({ token: rawToken });

    expect(secondResponse.status).toBe(400);
    expect(secondResponse.body.success).toBe(false);

    expect(mockUser.findOneAndUpdate).toHaveBeenCalledTimes(2);
  });
});
