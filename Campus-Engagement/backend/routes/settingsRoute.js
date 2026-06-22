import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { getSettings, updateSettings } from "../controllers/settingsController.js";

const router = Router();

router.get("/", protect, getSettings);
router.put("/", protect, authorizeRoles("admin"), updateSettings);

export default router;
