
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User from "../modules/users/user.model.js";
import Session from "../modules/auth/session.model.js";

export const authenticateUser = async (req, res, next) => {
  try {
    const accessToken = req.cookies?.accessToken;

    if (!accessToken) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        accessToken,
        process.env.JWT_ACCESS_SECRET
      );
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired access token.",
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
        message: "Invalid authentication token.",
      });
    }

    // Verify that the associated session is still active.
    const session = await Session.findOne({
      _id: sid,
      user: sub,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session expired or revoked. Please log in again.",
      });
    }

    const user = await User.findById(sub).select(
      "_id name email role accountStatus isEmailVerified"
    );

    if (!user || user.accountStatus !== "active") {
      return res.status(401).json({
        success: false,
        message: "User account is unavailable.",
      });
    }

    req.user = user;
    req.session = session;

    next();
  } catch (error) {
    next(error);
  }
};
