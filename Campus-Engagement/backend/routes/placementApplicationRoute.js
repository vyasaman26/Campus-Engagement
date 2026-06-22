import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  getAllApplications,
  updateApplicationStatus,
} from "../controllers/placementApplicationController.js";

const router = Router();

router.get("/", protect, authorizeRoles("placement"), getAllApplications);
router.patch("/:id/status", protect, authorizeRoles("placement"), updateApplicationStatus);

export default router;
