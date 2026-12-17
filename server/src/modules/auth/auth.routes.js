
import { Router } from "express";

import { register } from "./auth.controller.js";
import { loginUser } from "./login.controller.js";
import { refreshAccessToken } from "./refresh-token.controller.js";
import { logoutUser } from "./logout.controller.js";
import { authenticateUser } from "../../middleware/auth.middleware.js";
import { getCurrentUser } from "./me.controller.js";
import { verifyEmail } from "./verify-email.controller.js";
import { resendVerificationEmail } from "./resend-verification.controller.js";
import {
  loginLimiter,
  registerLimiter,
  resendVerificationLimiter,
  verifyEmailLimiter,
} from "../../middleware/auth-rate-limit.middleware.js";


const router = Router();

router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, loginUser);
router.post("/refresh", refreshAccessToken);
router.post("/logout", logoutUser);

router.get("/me", authenticateUser, getCurrentUser);

router.post("/verify-email", verifyEmailLimiter, verifyEmail);
router.post(
  "/resend-verification",
  resendVerificationLimiter,
  resendVerificationEmail
);

export default router;
