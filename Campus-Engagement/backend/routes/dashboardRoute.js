import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  getStudentDashboardData,
  getClubDashboardData,
  getFacultyDashboardData,
  getAdminDashboardData,
} from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/student", protect, authorizeRoles("student"), getStudentDashboardData);
router.get("/club", protect, authorizeRoles("club"), getClubDashboardData);
router.get("/faculty", protect, authorizeRoles("faculty"), getFacultyDashboardData);

router.get("/admin", protect, authorizeRoles("admin"), getAdminDashboardData);

export default router;
