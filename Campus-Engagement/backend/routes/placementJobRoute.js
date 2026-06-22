import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  createJob,
  getJobs,
  updateJob,
  deleteJob,
} from "../controllers/placementJobController.js";

const router = Router();

router.post("/", protect, authorizeRoles("placement"), createJob);
router.get("/", protect, authorizeRoles("placement"), getJobs);
router.put("/:id", protect, authorizeRoles("placement"), updateJob);
router.delete("/:id", protect, authorizeRoles("placement"), deleteJob);

export default router;
