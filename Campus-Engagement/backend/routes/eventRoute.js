import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  createEvent,
  approveEvent,
  getApprovedEvents,
  eventRegistration,
  getPendingEvents,
  getMyEvents,
  getParticipants,
  cancelEventRegistration,
  updateEvent,
  deleteEvent,
} from "../controllers/eventController.js";

const router = express.Router();

router.post("/create", protect, authorizeRoles("club", "admin"), createEvent);

router.patch("/approve/:id", protect, authorizeRoles("faculty"), approveEvent);

router.get("/approvedEvents", protect, getApprovedEvents);

router.patch(
  "/registerEvents/:id",
  protect,
  authorizeRoles("student"),
  eventRegistration,
);

router.get(
  "/pending-events",
  protect,
  authorizeRoles("faculty"),
  getPendingEvents,
);

router.get("/my-events", protect, authorizeRoles("club", "admin"), getMyEvents);

router.get(
  "/participants/:id",
  protect,
  authorizeRoles("club", "admin", "faculty"),
  getParticipants,
);

router.patch(
  "/cancel-registration/:id",
  protect,
  authorizeRoles("student"),
  cancelEventRegistration,
);

router.patch(
  "/update-event/:id",
  protect,
  authorizeRoles("club", "admin"),
  updateEvent,
);

router.delete("/:id", protect, authorizeRoles("club", "admin"), deleteEvent);

export default router;
