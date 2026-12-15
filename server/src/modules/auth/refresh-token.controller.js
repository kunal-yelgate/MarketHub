
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { createHash } from "node:crypto";

import User from "../users/user.model.js";
import Session from "./session.model.js";

const hashToken = (token) => {
  return createHash("sha256")
    .update(token)
    .digest("hex");
};

export const refreshAccessToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is missing.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET
      );
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token.",
      });
    }

    const { sub, sid } = decoded;

    if (
      typeof sub !== "string" ||
      !mongoose.isValidObjectId(sub) ||
      typeof sid !== "string" ||
      !mongoose.isValidObjectId(sid)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token.",
      });
    }

    const session = await Session.findById(sid)
      .select("+refreshTokenHash");

    if (
      !session ||
      session.user.toString() !== sub ||
      session.revokedAt ||
      session.expiresAt <= new Date()
    ) {
      return res.status(401).json({
        success: false,
        message: "Session is invalid or expired.",
      });
    }

    const currentTokenHash = hashToken(refreshToken);

    // A previously rotated token has been reused.
    if (session.refreshTokenHash !== currentTokenHash) {
      session.revokedAt = new Date();
      await session.save();

      return res.status(401).json({
        success: false,
        message: "Refresh token reuse detected. Please log in again.",
      });
    }

    const user = await User.findById(sub);

    if (!user || user.accountStatus !== "active") {
      session.revokedAt = new Date();
      await session.save();

      return res.status(401).json({
        success: false,
        message: "User account is unavailable.",
      });
    }

    const newAccessToken = jwt.sign(
      {
        sub: user._id.toString(),
        sid: session._id.toString(),
        role: user.role,
      },
      process.env.JWT_ACCESS_SECRET,
      {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
      }
    );

    const newRefreshToken = jwt.sign(
      {
        sub: user._id.toString(),
        sid: session._id.toString(),
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
      }
    );

    const newTokenHash = hashToken(newRefreshToken);

    // Atomic compare-and-swap prevents two requests from
    // successfully rotating the same refresh token.
    const updatedSession = await Session.findOneAndUpdate(
      {
        _id: session._id,
        user: user._id,
        refreshTokenHash: currentTokenHash,
        revokedAt: null,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          refreshTokenHash: newTokenHash,
          lastUsedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!updatedSession) {
      await Session.updateOne(
        { _id: session._id, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );

      return res.status(401).json({
        success: false,
        message: "Session is no longer valid. Please log in again.",
      });
    }

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
      path: "/",
    });

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/api/v1/auth",
    });

    return res.status(200).json({
      success: true,
      message: "Tokens refreshed successfully.",
    });
  } catch (error) {
    next(error);
  }
};
