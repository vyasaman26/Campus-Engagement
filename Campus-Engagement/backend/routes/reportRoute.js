import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  getEventParticipationReport,
  getEventRegistrationReport,
  getEventStatisticsReport,
} from "../controllers/reportController.js";

const router = Router();

router.get("/events/participation", protect, getEventParticipationReport);
router.get("/events/registrations", protect, getEventRegistrationReport);
router.get("/events/statistics", protect, getEventStatisticsReport);

export default router;
