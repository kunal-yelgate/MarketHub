
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../users/user.model.js";
import Session from "./session.model.js";

import { loginSchema } from "./auth.validation.js";
import { createHash, randomBytes } from "node:crypto";
import mongoose from "mongoose";


export const loginUser = async (req, res, next) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid login data.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { email, password } = validation.data;

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }
    // Prevent unverified users from logging in
    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
      });
    }
    if (user.accountStatus !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active.",
      });
    }

    const tokenPayload = {
      sub: user._id.toString(),
      role: user.role,
    };

    const sessionId = new mongoose.Types.ObjectId();

  const accessToken = jwt.sign(
      {
        sub: user._id.toString(),
        sid: sessionId.toString(),
        role: user.role,
      },
      process.env.JWT_ACCESS_SECRET,
      {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
      }
    );

    const refreshToken = jwt.sign(
    {
        sub: user._id.toString(),
        sid: sessionId,
    },
    process.env.JWT_REFRESH_SECRET,
    {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    }
    );

    // Store only the SHA-256 hash of the refresh token.
   const refreshTokenHash = createHash("sha256")
  .update(refreshToken)
  .digest("hex");

    const refreshExpiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    await Session.create({
    _id: sessionId,
    user: user._id,
    refreshTokenHash,
    expiresAt: refreshExpiresAt,
    userAgent: req.get("user-agent") || null,
    ipAddress: req.ip || null,
    });

    res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 15 * 60 * 1000,
    path: "/",
    });

    res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/v1/auth",
    });

    

    user.lastLoginAt = new Date();
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
