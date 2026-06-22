import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    platformName: {
      type: String,
      default: "Campus Engagement Platform",
    },
    contactEmail: {
      type: String,
      default: "",
    },
    notifications: {
      emailNotifications: { type: Boolean, default: true },
      pushNotifications: { type: Boolean, default: true },
      eventReminders: { type: Boolean, default: true },
      placementUpdates: { type: Boolean, default: true },
    },
    placement: {
      minCGPA: { type: Number, default: 0 },
      maxApplicationsPerStudent: { type: Number, default: 0 },
      allowMultipleApplications: { type: Boolean, default: true },
      defaultApplicationDeadlineDays: { type: Number, default: 30 },
    },
    events: {
      maxParticipantsDefault: { type: Number, default: 50 },
      requireApproval: { type: Boolean, default: true },
      allowStudentCancellation: { type: Boolean, default: true },
    },
    maintenance: {
      maintenanceMode: { type: Boolean, default: false },
      maintenanceMessage: { type: String, default: "" },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true },
);

const Settings = mongoose.model("Settings", settingsSchema);
export default Settings;
