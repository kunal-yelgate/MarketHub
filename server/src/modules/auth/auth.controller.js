
import bcrypt from "bcrypt";
import { randomBytes, createHash } from "crypto";

import User from "../users/user.model.js";
import { registerSchema } from "./auth.validation.js";
import { sendVerificationEmail } from "./email.service.js";

export const register = async (req, res, next) => {
  try {
    // 1. Validate registration input
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration data.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { name, email, password } = validation.data;

    // 2. Check whether the email is already registered
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    // 3. Generate a secure verification token
    const verificationToken = randomBytes(32).toString("hex");

    // Store only the SHA-256 hash in MongoDB
    const verificationTokenHash = createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    // Token expires after 24 hours
    const verificationExpiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    // 4. Hash the user's password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 5. Create an unverified customer account
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "customer",
      isEmailVerified: false,
      emailVerificationTokenHash: verificationTokenHash,
      emailVerificationExpiresAt: verificationExpiresAt,
    });

    // 6. Send verification email
    // Keep the account if email delivery fails.
    let emailSent = true;

    try {
      await sendVerificationEmail({
        to: user.email,
        token: verificationToken,
      });
    } catch (emailError) {
      emailSent = false;

      console.error(
        "Verification email delivery failed:",
        emailError.message
      );
    }

    // 7. Return a safe response
    // Never return the raw verification token or password.
    return res.status(201).json({
      success: true,
      message: emailSent
        ? "Registration successful. Please verify your email."
        : "Account created, but the verification email could not be sent. Please request another verification email.",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
        emailSent,
      },
    });
  } catch (error) {
    // Handle MongoDB duplicate email errors
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    next(error);
  }
};
