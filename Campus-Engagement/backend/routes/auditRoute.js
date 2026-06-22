import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { getAuditLogs, getAuditLogActions, getAuditLogStats } from "../controllers/auditController.js";

const router = Router();

router.get("/", protect, authorizeRoles("admin"), getAuditLogs);
router.get("/actions", protect, authorizeRoles("admin"), getAuditLogActions);
router.get("/stats", protect, authorizeRoles("admin"), getAuditLogStats);

export default router;
