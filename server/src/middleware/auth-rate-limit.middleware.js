
import { rateLimit } from "express-rate-limit";

const createAuthLimiter = (limit, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });

export const loginLimiter = createAuthLimiter(
  5,
  "Too many login attempts. Please try again after 15 minutes."
);

export const registerLimiter = createAuthLimiter(
  5,
  "Too many registration attempts. Please try again after 15 minutes."
);

export const resendVerificationLimiter = createAuthLimiter(
  3,
  "Too many verification email requests. Please try again after 15 minutes."
);

export const verifyEmailLimiter = createAuthLimiter(
  10,
  "Too many email verification attempts. Please try again after 15 minutes."
);
