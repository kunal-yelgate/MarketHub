
import { randomBytes, createHash } from "node:crypto";

import User from "../users/user.model.js";
import { resendVerificationSchema } from "./auth.validation.js";
import { sendVerificationEmail } from "./email.service.js";

export const resendVerificationEmail = async (req, res, next) => {
  try {
    const validation = resendVerificationSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address.",
      });
    }

    const { email } = validation.data;

    const genericResponse = {
      success: true,
      message:
        "If an unverified account exists for this email, a verification link will be sent.",
    };

    const user = await User.findOne({ email });

    if (!user || user.isEmailVerified || user.accountStatus !== "active") {
      return res.status(200).json(genericResponse);
    }

    const verificationToken = randomBytes(32).toString("hex");

    const verificationTokenHash = createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    const verificationExpiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    // Send email before replacing the existing token.
    try {
      await sendVerificationEmail({
        to: user.email,
        token: verificationToken,
      });
    } catch (emailError) {
      console.error(
        "Resend verification email failed:",
        emailError.message
      );

      return res.status(200).json(genericResponse);
    }

    // Update the token only after email delivery succeeds.
    user.emailVerificationTokenHash = verificationTokenHash;
    user.emailVerificationExpiresAt = verificationExpiresAt;

    await user.save();

    return res.status(200).json(genericResponse);
  } catch (error) {
    next(error);
  }
};
