
import SellerApplication from "./seller-application.model.js";
import { sellerApplicationSchema } from "./seller.validation.js";

export const submitSellerApplication = async (req, res, next) => {
  try {
    const validation = sellerApplicationSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller application data.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can apply to become sellers.",
      });
    }

    const existingApplication = await SellerApplication.findOne({
      user: req.user._id,
    });

    if (existingApplication) {
      if (existingApplication.status !== "rejected") {
        return res.status(409).json({
          success: false,
          message: "You already have an active or approved application.",
          data: {
            status: existingApplication.status,
          },
        });
      }

      // Allow rejected applicants to submit again.
      existingApplication.set({
        ...validation.data,
        status: "pending",
        reviewedBy: null,
        reviewedAt: null,
        rejectionReason: null,
      });

      await existingApplication.save();

      return res.status(200).json({
        success: true,
        message: "Seller application resubmitted successfully.",
        data: {
          application: existingApplication,
        },
      });
    }

    const application = await SellerApplication.create({
      ...validation.data,
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Seller application submitted successfully.",
      data: {
        application,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A seller application already exists for this account.",
      });
    }

    next(error);
  }
};
