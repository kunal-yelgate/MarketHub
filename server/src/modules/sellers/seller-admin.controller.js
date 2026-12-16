
import SellerApplication from "./seller-application.model.js";
import mongoose from "mongoose";
import User from "../users/user.model.js";
import AuditLog from "../admin/audit-log.model.js";
import { z } from "zod";

export const getSellerApplications = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const status = req.query.status || "pending";

    const allowedStatuses = ["pending", "approved", "rejected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status filter.",
        allowedStatuses,
      });
    }

    const filter = { status };

    const [applications, total] = await Promise.all([
      SellerApplication.find(filter)
        .populate("user", "name email role accountStatus")
        .populate("reviewedBy", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      SellerApplication.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Seller applications fetched successfully.",
      data: {
        applications,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};


export const approveSellerApplication = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { applicationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller application ID.",
      });
    }

    let approvedApplication;

    await session.withTransaction(async () => {
      const application = await SellerApplication.findById(applicationId)
        .session(session);

      if (!application) {
        const error = new Error("Seller application not found.");
        error.statusCode = 404;
        throw error;
      }

      if (application.status !== "pending") {
        const error = new Error(
          `Cannot approve an application with status: ${application.status}.`
        );
        error.statusCode = 409;
        throw error;
      }

      const user = await User.findById(application.user).session(session);

      if (!user) {
        const error = new Error("Applicant account not found.");
        error.statusCode = 404;
        throw error;
      }

      if (user.accountStatus !== "active") {
        const error = new Error(
          "Cannot approve an application from an inactive account."
        );
        error.statusCode = 409;
        throw error;
      }

      if (user.role !== "customer") {
        const error = new Error(
          "Only customer accounts can be promoted to seller."
        );
        error.statusCode = 409;
        throw error;
      }

      const previousRole = user.role;

      user.role = "seller";

      application.status = "approved";
      application.reviewedBy = req.user._id;
      application.reviewedAt = new Date();
      application.rejectionReason = null;

      await user.save({ session });
      await application.save({ session });

      await AuditLog.create(
        [
          {
            actor: req.user._id,
            action: "USER_ROLE_UPDATED",
            targetUser: user._id,
            changes: {
              before: { role: previousRole },
              after: { role: user.role },
            },
          },
        ],
        { session }
      );

      approvedApplication = application;
    });

    return res.status(200).json({
      success: true,
      message: "Seller application approved successfully.",
      data: {
        application: approvedApplication,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This seller application has already been processed.",
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};


const rejectionSchema = z.object({
  rejectionReason: z.string().trim().min(10).max(500),
}).strict();

export const rejectSellerApplication = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const validation = rejectionSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid rejection reason.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { applicationId } = req.params;
    const { rejectionReason } = validation.data;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller application ID.",
      });
    }

    let rejectedApplication;

    await session.withTransaction(async () => {
      const application = await SellerApplication.findById(applicationId)
        .session(session);

      if (!application) {
        const error = new Error("Seller application not found.");
        error.statusCode = 404;
        throw error;
      }

      if (application.status !== "pending") {
        const error = new Error(
          `Cannot reject an application with status: ${application.status}.`
        );
        error.statusCode = 409;
        throw error;
      }

      const user = await User.findById(application.user).session(session);

      if (!user) {
        const error = new Error("Applicant account not found.");
        error.statusCode = 404;
        throw error;
      }

      if (user.role !== "customer") {
        const error = new Error(
          "Only customer applications can be rejected."
        );
        error.statusCode = 409;
        throw error;
      }

      application.status = "rejected";
      application.reviewedBy = req.user._id;
      application.reviewedAt = new Date();
      application.rejectionReason = rejectionReason;

      await application.save({ session });

      await AuditLog.create(
        [
          {
            actor: req.user._id,
            action: "SELLER_APPLICATION_REJECTED",
            targetUser: user._id,
            changes: {
              before: { status: "pending" },
              after: {
                status: "rejected",
                rejectionReason,
              },
            },
          },
        ],
        { session }
      );

      rejectedApplication = application;
    });

    return res.status(200).json({
      success: true,
      message: "Seller application rejected successfully.",
      data: {
        application: rejectedApplication,
      },
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

