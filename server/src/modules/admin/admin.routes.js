
import { Router } from "express";

import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { getAllUsers } from "./admin.controller.js";
import { getUserById } from "./admin.controller.js";
import { updateUserStatus } from "./admin.controller.js";
import { updateUserRole } from "./admin.controller.js";
import { getDashboardStats } from "./admin.controller.js";
import { getAuditLogs } from "./admin.controller.js";

import {
  getSellerApplications,
  approveSellerApplication,
  rejectSellerApplication,
} from "../sellers/seller-admin.controller.js";

const router = Router();

// Admin-only test endpoint
router.get(
  "/dashboard",
  authenticateUser,
  authorizeRoles("admin"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Welcome to the MarketHub Admin Dashboard.",
      data: {
        userId: req.user._id,
        role: req.user.role,
      },
    });
  }
);

router.get(
  "/users",
  authenticateUser,
  authorizeRoles("admin"),
  getAllUsers
);

router.get(
  "/users/:userId",
  authenticateUser,
  authorizeRoles("admin"),
  getUserById
);

router.patch(
  "/users/:userId/status",
  authenticateUser,
  authorizeRoles("admin"),
  updateUserStatus
);

router.patch(
  "/users/:userId/role",
  authenticateUser,
  authorizeRoles("admin"),
  updateUserRole
);

router.get(
  "/dashboard/stats",
  authenticateUser,
  authorizeRoles("admin"),
  getDashboardStats
);

router.get(
  "/audit-logs",
  authenticateUser,
  authorizeRoles("admin"),
  getAuditLogs
);

// Admin: Get seller applications
router.get(
  "/seller-applications",
  authenticateUser,
  authorizeRoles("admin"),
  getSellerApplications
);

// Admin: Approve seller application
router.patch(
  "/seller-applications/:applicationId/approve",
  authenticateUser,
  authorizeRoles("admin"),
  approveSellerApplication
);

// Admin: Reject seller application
router.patch(
  "/seller-applications/:applicationId/reject",
  authenticateUser,
  authorizeRoles("admin"),
  rejectSellerApplication
);

export default router;
