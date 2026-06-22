import mongoose from "mongoose";

const jobApplicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobOpportunity",
      required: true,
    },
    resumeUrl: { type: String, default: "" },
    coverLetter: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"],
      default: "Applied",
    },
    remarks: { type: String, default: "" },
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

jobApplicationSchema.index({ student: 1, job: 1 }, { unique: true });
jobApplicationSchema.index({ job: 1, status: 1 });
jobApplicationSchema.index({ student: 1 });

const JobApplication = mongoose.model("JobApplication", jobApplicationSchema);
export default JobApplication;
