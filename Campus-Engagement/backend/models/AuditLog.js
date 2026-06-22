import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    action: {
      type: String,
      required: true,
      enum: [
        "login",
        "logout",
        "register",
        "event-created",
        "event-approved",
        "event-rejected",
        "event-updated",
        "event-deleted",
        "event-registered",
        "event-cancelled",
        "job-created",
        "job-updated",
        "job-deleted",
        "job-applied",
        "application-status-changed",
        "application-withdrawn",
        "company-created",
        "company-updated",
        "company-deleted",
        "profile-updated",
        "resume-uploaded",
        "resume-deleted",
        "banner-uploaded",
        "banner-deleted",
        "profile-picture-uploaded",
        "profile-picture-removed",
        "settings-updated",
        "password-reset",
      ],
    },
    entityType: {
      type: String,
      default: null,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ip: {
      type: String,
      default: "",
    },
    userAgent: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ createdAt: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);
export default AuditLog;
