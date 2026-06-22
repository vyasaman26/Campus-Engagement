import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { getAdminPlacementStats } from "../controllers/adminStatsController.js";

const router = Router();

router.get("/stats", protect, authorizeRoles("admin"), getAdminPlacementStats);

export default router;
