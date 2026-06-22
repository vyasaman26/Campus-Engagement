import PlacementCompany from "../models/PlacementCompany.js";
import JobOpportunity from "../models/JobOpportunity.js";
import JobApplication from "../models/JobApplication.js";

const getAdminPlacementStats = async (req, res) => {
  try {
    const [totalCompanies, totalJobs, totalApplications, totalSelected] =
      await Promise.all([
        PlacementCompany.countDocuments(),
        JobOpportunity.countDocuments(),
        JobApplication.countDocuments(),
        JobApplication.countDocuments({ status: "Selected" }),
      ]);

    const totalApplicants = await JobApplication.distinct("student");
    const uniqueApplicants = totalApplicants.length;
    const placementRate =
      uniqueApplicants > 0
        ? ((totalSelected / uniqueApplicants) * 100).toFixed(2)
        : 0;

    res.status(200).json({
      success: true,
      message: "Admin placement stats fetched successfully",
      data: {
        totalCompanies,
        totalJobs,
        totalApplications,
        totalSelected,
        uniqueApplicants,
        placementRate: parseFloat(placementRate),
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

export { getAdminPlacementStats };
