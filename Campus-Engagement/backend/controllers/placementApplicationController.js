import JobApplication from "../models/JobApplication.js";

export const getAllApplications = async (req, res) => {
  try {
    const { status, job } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (job) filter.job = job;

    const applications = await JobApplication.find(filter)
      .populate("student", "name email branch cgpa graduationYear resumeUrl")
      .populate({
        path: "job",
        populate: { path: "company", select: "name industry" },
      })
      .sort({ appliedAt: -1 });
    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!status) return res.status(400).json({ success: false, message: "Status is required" });

    const validStatuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const application = await JobApplication.findByIdAndUpdate(
      req.params.id,
      { status, remarks },
      { new: true, runValidators: true },
    )
      .populate("student", "name email")
      .populate({
        path: "job",
        populate: { path: "company", select: "name" },
      });

    if (!application) return res.status(404).json({ success: false, message: "Application not found" });
    res.status(200).json({ success: true, message: "Status updated", data: application });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};
