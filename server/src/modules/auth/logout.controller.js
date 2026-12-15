
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import Session from "./session.model.js";

export const logoutUser = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.JWT_REFRESH_SECRET
        );

        const { sub, sid } = decoded;

        if (
          typeof sub === "string" &&
          mongoose.isValidObjectId(sub) &&
          typeof sid === "string" &&
          mongoose.isValidObjectId(sid)
        ) {
          await Session.updateOne(
            {
              _id: sid,
              user: sub,
              revokedAt: null,
            },
            {
              $set: {
                revokedAt: new Date(),
              },
            }
          );
        }
      } catch {
        // Invalid or expired tokens cannot identify a trusted session.
        // Cookies are still cleared below.
      }
    }

    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/v1/auth",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  } catch (error) {
    next(error);
  }
};
