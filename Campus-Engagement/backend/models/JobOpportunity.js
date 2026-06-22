import mongoose from "mongoose";

const jobOpportunitySchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlacementCompany",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    location: { type: String, default: "" },
    jobType: {
      type: String,
      enum: ["Internship", "Full Time", "PPO"],
      required: true,
    },
    package: { type: String, default: "" },
    skillsRequired: [{ type: String }],
    eligibleBranches: [{ type: String }],
    minimumCGPA: { type: Number, default: 0, min: 0, max: 10 },
    applicationDeadline: { type: Date },
    openPositions: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ["Open", "Closed"],
      default: "Open",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

jobOpportunitySchema.index({ status: 1, applicationDeadline: 1 });
jobOpportunitySchema.index({ company: 1 });

const JobOpportunity = mongoose.model("JobOpportunity", jobOpportunitySchema);
export default JobOpportunity;
