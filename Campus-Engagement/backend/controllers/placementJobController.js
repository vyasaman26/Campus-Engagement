import JobOpportunity from "../models/JobOpportunity.js";

export const createJob = async (req, res) => {
  try {
    const job = await JobOpportunity.create({
      ...req.body,
      createdBy: req.user.id,
    });
    const populated = await job.populate("company", "name industry");
    res.status(201).json({ success: true, message: "Job created", data: populated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};

export const getJobs = async (req, res) => {
  try {
    const jobs = await JobOpportunity.find()
      .populate("company", "name industry location logo")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};

export const updateJob = async (req, res) => {
  try {
    const job = await JobOpportunity.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("company", "name industry");
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.status(200).json({ success: true, message: "Job updated", data: job });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const job = await JobOpportunity.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.status(200).json({ success: true, message: "Job deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};
