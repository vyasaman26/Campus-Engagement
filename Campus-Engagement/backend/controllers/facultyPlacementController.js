import PlacementCompany from "../models/PlacementCompany.js";
import JobOpportunity from "../models/JobOpportunity.js";
import JobApplication from "../models/JobApplication.js";

export const getFacultyPlacementOverview = async (req, res) => {
  try {
    const [totalCompanies, totalJobs, totalApplications, statusDistribution] =
      await Promise.all([
        PlacementCompany.countDocuments(),
        JobOpportunity.countDocuments(),
        JobApplication.countDocuments(),
        JobApplication.aggregate([
          { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),
      ]);

    const totalSelected = await JobApplication.countDocuments({ status: "Selected" });
    const uniqueApplicants = await JobApplication.distinct("student");
    const placementRate =
      uniqueApplicants.length > 0
        ? ((totalSelected / uniqueApplicants.length) * 100).toFixed(2)
        : 0;

    const statusMap = {};
    statusDistribution.forEach((s) => { statusMap[s._id] = s.count; });

    res.status(200).json({
      success: true,
      message: "Faculty placement overview fetched successfully",
      data: {
        totalCompanies,
        totalJobs,
        totalApplications,
        totalSelected,
        uniqueApplicants: uniqueApplicants.length,
        placementRate: parseFloat(placementRate),
        statusDistribution: statusMap,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};
