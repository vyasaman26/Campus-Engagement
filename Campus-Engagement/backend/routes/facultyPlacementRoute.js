import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { getFacultyPlacementOverview } from "../controllers/facultyPlacementController.js";

const router = Router();

router.get("/overview", protect, authorizeRoles("faculty"), getFacultyPlacementOverview);

export default router;
