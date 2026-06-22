import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { validateObjectId } from "../middleware/validation.js";
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../controllers/notificationController.js";

const router = express.Router();

router.get("/", protect, getNotifications);
router.get("/unread-count", protect, getUnreadCount);
router.patch("/read-all", protect, markAllAsRead);
router.patch("/:id/read", protect, validateObjectId(), markAsRead);
router.delete("/:id", protect, validateObjectId(), deleteNotification);

export default router;
