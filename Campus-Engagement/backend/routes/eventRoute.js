import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validateObjectId } from "../middleware/validation.js";
import {
  createEvent,
  updateEvent,
  deleteEvent,
  getMyEvents,
  getPendingEvents,
  approveEvent,
  rejectEvent,
  getApprovedEvents,
  getEventDetails,
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
} from "../controllers/eventController.js";

const router = express.Router();

router.get("/my-events", protect, authorizeRoles("club", "admin"), getMyEvents);
router.get(
  "/my-registrations",
  protect,
  authorizeRoles("student"),
  getMyRegistrations,
);
router.get("/pending", protect, authorizeRoles("faculty"), getPendingEvents);

router.post("/", protect, authorizeRoles("club", "admin"), createEvent);
router.get("/", protect, authorizeRoles("student"), getApprovedEvents);

router.get(
  "/:id",
  protect,
  authorizeRoles("student"),
  validateObjectId(),
  getEventDetails,
);
router.put(
  "/:id",
  protect,
  authorizeRoles("club", "admin"),
  validateObjectId(),
  updateEvent,
);
router.delete(
  "/:id",
  protect,
  authorizeRoles("club", "admin"),
  validateObjectId(),
  deleteEvent,
);
router.patch(
  "/:id/approve",
  protect,
  authorizeRoles("faculty"),
  validateObjectId(),
  approveEvent,
);
router.patch(
  "/:id/reject",
  protect,
  authorizeRoles("faculty"),
  validateObjectId(),
  rejectEvent,
);
router.post(
  "/:id/register",
  protect,
  authorizeRoles("student"),
  validateObjectId(),
  registerForEvent,
);
router.delete(
  "/:id/register",
  protect,
  authorizeRoles("student"),
  validateObjectId(),
  cancelRegistration,
);

export default router;
