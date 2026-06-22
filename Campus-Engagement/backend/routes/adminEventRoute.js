import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  getAllEvents,
  getEventStatistics,
} from "../controllers/adminEventController.js";

const router = express.Router();

router.get("/stats", protect, authorizeRoles("admin"), getEventStatistics);
router.get("/", protect, authorizeRoles("admin"), getAllEvents);

export default router;
