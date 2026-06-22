import {
  getStudentDashboard,
  getClubDashboard,
  getFacultyDashboard,
  getAdminDashboard,
} from "../services/dashboardService.js";

const getStudentDashboardData = async (req, res) => {
  try {
    const result = await getStudentDashboard(req.user.id);

    res.status(200).json({
      success: true,
      message: "Student dashboard data fetched successfully",
      data: result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const getClubDashboardData = async (req, res) => {
  try {
    const result = await getClubDashboard(req.user.id);

    res.status(200).json({
      success: true,
      message: "Club dashboard data fetched successfully",
      data: result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const getFacultyDashboardData = async (req, res) => {
  try {
    const result = await getFacultyDashboard(req.user.id);

    res.status(200).json({
      success: true,
      message: "Faculty dashboard data fetched successfully",
      data: result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};



const getAdminDashboardData = async (req, res) => {
  try {
    const result = await getAdminDashboard(req.user.id);

    res.status(200).json({
      success: true,
      message: "Admin dashboard data fetched successfully",
      data: result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

export {
  getStudentDashboardData,
  getClubDashboardData,
  getFacultyDashboardData,
  getAdminDashboardData,
};
