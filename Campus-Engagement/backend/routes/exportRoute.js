import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { exportPDF, exportExcel } from "../controllers/exportController.js";

const router = Router();

router.post("/pdf", protect, exportPDF);
router.post("/excel", protect, exportExcel);

export default router;
