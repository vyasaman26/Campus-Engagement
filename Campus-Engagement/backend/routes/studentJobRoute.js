import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  getEligibleJobs,
  getStudentJobDetails,
} from "../controllers/studentJobController.js";
import { applyForJob } from "../controllers/studentApplicationController.js";

const router = Router();

router.get("/", protect, authorizeRoles("student"), getEligibleJobs);
router.get("/:id", protect, authorizeRoles("student"), getStudentJobDetails);
router.post("/:id/apply", protect, authorizeRoles("student"), applyForJob);

export default router;
