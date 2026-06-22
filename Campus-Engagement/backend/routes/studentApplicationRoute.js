import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  getMyApplications,
  withdrawApplication,
} from "../controllers/studentApplicationController.js";

const router = Router();

router.get("/", protect, authorizeRoles("student"), getMyApplications);
router.delete("/:id", protect, authorizeRoles("student"), withdrawApplication);

export default router;
