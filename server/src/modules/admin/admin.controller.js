
import User from "../users/user.model.js";
import mongoose from "mongoose";
import AuditLog from "./audit-log.model.js";

const VALID_ROLES = ["customer", "seller"];
const VALID_STATUSES = ["active", "suspended", "blocked"];

export const getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const { search, role, status } = req.query;

    const filter = {};

    if (role) {
      if (!VALID_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role filter.",
        });
      }

      filter.role = role;
    }

    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid account status filter.",
        });
      }

      filter.accountStatus = status;
    }

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select("_id name email role accountStatus isEmailVerified createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Users retrieved successfully.",
      data: {
        users,
        pagination: {
          currentPage: page,
          limit,
          totalUsers,
          totalPages: Math.ceil(totalUsers / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};


export const getUserById = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    // Retrieve user without exposing password
    const user = await User.findById(userId)
      .select(
        "_id name email role accountStatus isEmailVerified lastLoginAt createdAt updatedAt"
      )
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User details retrieved successfully.",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};



export const updateUserStatus = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { userId } = req.params;
    const { accountStatus } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const allowedStatuses = ["active", "suspended", "blocked"];

    if (!allowedStatuses.includes(accountStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account status.",
      });
    }

    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own account status.",
      });
    }

    let updatedUser;

    await session.withTransaction(async () => {
      const user = await User.findById(userId).session(session);

      if (!user) {
        const error = new Error("User not found.");
        error.statusCode = 404;
        throw error;
      }

      const previousStatus = user.accountStatus;

      if (previousStatus === accountStatus) {
        updatedUser = user;
        return;
      }

      user.accountStatus = accountStatus;
      await user.save({ session });

      await AuditLog.create(
        [{
          actor: req.user._id,
          action: "USER_STATUS_UPDATED",
          targetUser: user._id,
          changes: {
            before: previousStatus,
            after: accountStatus,
          },
        }],
        { session }
      );

      updatedUser = user;
    });

    return res.status(200).json({
      success: true,
      message: "User account status updated successfully.",
      data: {
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          accountStatus: updatedUser.accountStatus,
        },
      },
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};




export const updateUserRole = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const allowedRoles = ["customer", "seller"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role.",
      });
    }

    let updatedUser;

    await session.withTransaction(async () => {
      const user = await User.findById(userId).session(session);

      if (!user) {
        const error = new Error("User not found.");
        error.statusCode = 404;
        throw error;
      }

      if (user.role === "admin") {
        const error = new Error(
          "Changing another admin's role is not permitted."
        );
        error.statusCode = 403;
        throw error;
      }

      const previousRole = user.role;

      if (previousRole === role) {
        updatedUser = user;
        return;
      }

      user.role = role;
      await user.save({ session });

      await AuditLog.create(
        [{
          actor: req.user._id,
          action: "USER_ROLE_UPDATED",
          targetUser: user._id,
          changes: {
            before: previousRole,
            after: role,
          },
        }],
        { session }
      );

      updatedUser = user;
    });

    return res.status(200).json({
      success: true,
      message: "User role updated successfully.",
      data: {
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          accountStatus: updatedUser.accountStatus,
        },
      },
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};



export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalSellers,
      totalAdmins,
      activeUsers,
      suspendedUsers,
      blockedUsers,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "seller" }),
      User.countDocuments({ role: "admin" }),
      User.countDocuments({ accountStatus: "active" }),
      User.countDocuments({ accountStatus: "suspended" }),
      User.countDocuments({ accountStatus: "blocked" }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics retrieved successfully.",
      data: {
        users: {
          total: totalUsers,
          customers: totalCustomers,
          sellers: totalSellers,
          admins: totalAdmins,
        },
        accounts: {
          active: activeUsers,
          suspended: suspendedUsers,
          blocked: blockedUsers,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};


export const getAuditLogs = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const { action } = req.query;

    const allowedActions = [
      "USER_STATUS_UPDATED",
      "USER_ROLE_UPDATED",
      "SELLER_APPLICATION_REJECTED",
    ];

    const filter = {};

    if (action) {
      if (!allowedActions.includes(action)) {
        return res.status(400).json({
          success: false,
          message: "Invalid audit log action.",
        });
      }

      filter.action = action;
    }

    const skip = (page - 1) * limit;

    const [logs, totalLogs] = await Promise.all([
      AuditLog.find(filter)
        .populate("actor", "name email role")
        .populate("targetUser", "name email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      AuditLog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Audit logs retrieved successfully.",
      data: {
        logs,
        pagination: {
          currentPage: page,
          limit,
          totalLogs,
          totalPages: Math.ceil(totalLogs / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
