import JobApplication from "../models/JobApplication.js";
import JobOpportunity from "../models/JobOpportunity.js";
import User from "../models/user.js";

export const applyForJob = async (req, res) => {
  try {
    const job = await JobOpportunity.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });

    const student = await User.findById(req.user.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });

    if (job.status !== "Open") {
      return res.status(400).json({ success: false, message: "This job is no longer open for applications" });
    }

    if (job.applicationDeadline && new Date(job.applicationDeadline) < new Date()) {
      return res.status(400).json({ success: false, message: "Application deadline has passed" });
    }

    if (student.cgpa < job.minimumCGPA) {
      return res.status(400).json({ success: false, message: "CGPA does not meet the minimum requirement" });
    }

    if (job.eligibleBranches.length > 0 && !job.eligibleBranches.includes(student.branch)) {
      return res.status(400).json({ success: false, message: "Your branch is not eligible for this job" });
    }

    const existing = await JobApplication.findOne({ student: req.user.id, job: job._id });
    if (existing) {
      return res.status(400).json({ success: false, message: "You have already applied for this job" });
    }

    const application = await JobApplication.create({
      student: req.user.id,
      job: job._id,
      resumeUrl: req.body.resumeUrl || student.resumeUrl || "",
      coverLetter: req.body.coverLetter || "",
      appliedAt: new Date(),
    });

    res.status(201).json({ success: true, message: "Application submitted", data: application });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};

export const getMyApplications = async (req, res) => {
  try {
    const applications = await JobApplication.find({ student: req.user.id })
      .populate({
        path: "job",
        populate: { path: "company", select: "name industry location" },
      })
      .sort({ appliedAt: -1 });
    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};

export const withdrawApplication = async (req, res) => {
  try {
    const application = await JobApplication.findOneAndDelete({
      _id: req.params.id,
      student: req.user.id,
    });
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });
    res.status(200).json({ success: true, message: "Application withdrawn" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};
