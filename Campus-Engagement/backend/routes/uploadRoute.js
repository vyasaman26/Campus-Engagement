import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { uploadResume as uploadResumeMiddleware, uploadImage, uploadBanner } from "../middleware/upload.js";
import {
  uploadResume,
  deleteResume,
  uploadProfilePicture,
  removeProfilePicture,
  uploadEventBanner,
  deleteEventBanner,
  uploadCompanyLogo,
  viewResume,
} from "../controllers/uploadController.js";

const router = Router();

router.post("/resume", protect, uploadResumeMiddleware, uploadResume);
router.delete("/resume", protect, deleteResume);
router.get("/resume/:id", protect, viewResume);

router.post("/profile-picture", protect, uploadImage, uploadProfilePicture);
router.delete("/profile-picture", protect, removeProfilePicture);

router.post("/events/:id/banner", protect, uploadBanner, uploadEventBanner);
router.delete("/events/:id/banner", protect, deleteEventBanner);

router.post(
  "/companies/:id/logo",
  protect,
  authorizeRoles("placement", "admin"),
  uploadImage,
  uploadCompanyLogo,
);

export default router;
