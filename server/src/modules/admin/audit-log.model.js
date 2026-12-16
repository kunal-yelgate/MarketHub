
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    action: {
      type: String,
      enum: [
        "USER_STATUS_UPDATED",
        "USER_ROLE_UPDATED",
        "SELLER_APPLICATION_REJECTED",
      ],
      required: true,
    },

    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    changes: {
    before: {
        type: mongoose.Schema.Types.Mixed,
        default: null,
    },
    after: {
        type: mongoose.Schema.Types.Mixed,
        default: null,
    },
    },
  },
  {
    timestamps: true,
  }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ actor: 1, createdAt: -1 });
auditLogSchema.index({ targetUser: 1, createdAt: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
