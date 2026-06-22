import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  createCompany,
  getCompanies,
  updateCompany,
  deleteCompany,
} from "../controllers/placementCompanyController.js";

const router = Router();

router.post("/", protect, authorizeRoles("placement"), createCompany);
router.get("/", protect, authorizeRoles("placement"), getCompanies);
router.put("/:id", protect, authorizeRoles("placement"), updateCompany);
router.delete("/:id", protect, authorizeRoles("placement"), deleteCompany);

export default router;
