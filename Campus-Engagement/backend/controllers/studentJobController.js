import JobOpportunity from "../models/JobOpportunity.js";
import JobApplication from "../models/JobApplication.js";
import User from "../models/user.js";

export const getEligibleJobs = async (req, res) => {
  try {
    const student = await User.findById(req.user.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });

    const jobs = await JobOpportunity.find({ status: "Open" })
      .populate("company", "name industry location logo")
      .sort({ createdAt: -1 });

    const appliedJobs = await JobApplication.find({ student: req.user.id }).distinct("job");

    const enriched = jobs.map((job) => {
      const isEligible =
        student.cgpa >= job.minimumCGPA &&
        (job.eligibleBranches.length === 0 || job.eligibleBranches.includes(student.branch)) &&
        (!job.applicationDeadline || new Date(job.applicationDeadline) > new Date()) &&
        job.status === "Open";

      const hasApplied = appliedJobs.some((id) => id.equals(job._id));

      return {
        ...job.toObject(),
        isEligible,
        hasApplied,
      };
    });

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};

export const getStudentJobDetails = async (req, res) => {
  try {
    const student = await User.findById(req.user.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });

    const job = await JobOpportunity.findById(req.params.id)
      .populate("company", "name industry location website logo description contactEmail contactPhone");

    if (!job) return res.status(404).json({ success: false, message: "Job not found" });

    const hasApplied = await JobApplication.findOne({ student: req.user.id, job: job._id });

    const isEligible =
      student.cgpa >= job.minimumCGPA &&
      (job.eligibleBranches.length === 0 || job.eligibleBranches.includes(student.branch)) &&
      (!job.applicationDeadline || new Date(job.applicationDeadline) > new Date()) &&
      job.status === "Open";

    res.status(200).json({
      success: true,
      data: {
        ...job.toObject(),
        isEligible,
        hasApplied: !!hasApplied,
        applicationId: hasApplied?._id || null,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};
