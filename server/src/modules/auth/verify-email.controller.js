
import { createHash } from "node:crypto";

import User from "../users/user.model.js";
import { verifyEmailSchema } from "./auth.validation.js";

export const verifyEmail = async (req, res, next) => {
  try {
    // 1. Validate the incoming token.
    const validation = verifyEmailSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification request.",
      });
    }

    const { token } = validation.data;

    // 2. Hash the token.
    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    // 3. Atomically verify the account and consume the token.
    const user = await User.findOneAndUpdate(
      {
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: { $gt: new Date() },
        isEmailVerified: false,
      },
      {
        $set: {
          isEmailVerified: true,
          emailVerificationTokenHash: null,
          emailVerificationExpiresAt: null,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    // 4. No matching token means invalid, expired, or already used.
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Verification link is invalid or has expired.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now log in.",
    });
  } catch (error) {
    next(error);
  }
};
