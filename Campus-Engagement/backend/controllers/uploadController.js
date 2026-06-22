import User from "../models/user.js";
import Event from "../models/events.js";
import PlacementCompany from "../models/PlacementCompany.js";
import { uploadToCloudinary, deleteFromCloudinary, extractPublicId } from "../services/uploadService.js";
import { sendEmail, getTemplate } from "../services/emailService.js";
import { createAuditLog } from "../services/auditService.js";
import { notifyAndLog } from "../services/notificationService.js";

export async function uploadResume(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.resumeUrl) {
      const oldPublicId = extractPublicId(user.resumeUrl);
      await deleteFromCloudinary(oldPublicId);
    }

    const result = await uploadToCloudinary(req.file.buffer, "resumes", `resume_${req.user.id}_${Date.now()}`);

    user.resumeUrl = result.secure_url;
    await user.save();

    await notifyAndLog({
      recipient: req.user.id,
      title: "Resume Uploaded",
      message: "Your resume has been uploaded successfully.",
      type: "placement",
      referenceId: req.user.id,
      referenceType: "User",
      user: req.user.id,
      action: "resume-uploaded",
      entityType: "User",
      entityId: req.user.id,
      description: "Resume uploaded",
    });

    await createAuditLog({
      user: req.user.id,
      action: "resume-uploaded",
      entityType: "User",
      entityId: req.user.id,
      metadata: { fileName: req.file.originalname, fileSize: req.file.size },
      req,
    });

    res.status(200).json({
      success: true,
      message: "Resume uploaded successfully",
      data: { resumeUrl: result.secure_url },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function deleteResume(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!user.resumeUrl) {
      return res.status(400).json({ success: false, message: "No resume to delete" });
    }

    const publicId = extractPublicId(user.resumeUrl);
    await deleteFromCloudinary(publicId);

    user.resumeUrl = "";
    await user.save();

    await createAuditLog({
      user: req.user.id,
      action: "resume-deleted",
      entityType: "User",
      entityId: req.user.id,
      metadata: {},
      req,
    });

    res.status(200).json({ success: true, message: "Resume deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function uploadProfilePicture(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.profilePicture) {
      const oldPublicId = extractPublicId(user.profilePicture);
      await deleteFromCloudinary(oldPublicId);
    }

    const result = await uploadToCloudinary(req.file.buffer, "profiles", `profile_${req.user.id}`);

    user.profilePicture = result.secure_url;
    await user.save();

    await createAuditLog({
      user: req.user.id,
      action: "profile-picture-uploaded",
      entityType: "User",
      entityId: req.user.id,
      req,
    });

    res.status(200).json({
      success: true,
      message: "Profile picture updated successfully",
      data: { profilePicture: result.secure_url },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function removeProfilePicture(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!user.profilePicture) {
      return res.status(400).json({ success: false, message: "No profile picture to remove" });
    }

    const publicId = extractPublicId(user.profilePicture);
    await deleteFromCloudinary(publicId);

    user.profilePicture = "";
    await user.save();

    await createAuditLog({
      user: req.user.id,
      action: "profile-picture-removed",
      entityType: "User",
      entityId: req.user.id,
      req,
    });

    res.status(200).json({ success: true, message: "Profile picture removed successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function uploadEventBanner(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (event.organizerClub.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    if (event.bannerImage) {
      const oldPublicId = extractPublicId(event.bannerImage);
      await deleteFromCloudinary(oldPublicId);
    }

    const result = await uploadToCloudinary(req.file.buffer, "banners", `banner_${id}`);

    event.bannerImage = result.secure_url;
    await event.save();

    await createAuditLog({
      user: req.user.id,
      action: "banner-uploaded",
      entityType: "Event",
      entityId: event._id,
      req,
    });

    res.status(200).json({
      success: true,
      message: "Event banner uploaded successfully",
      data: { bannerImage: result.secure_url },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function deleteEventBanner(req, res) {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (event.organizerClub.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    if (!event.bannerImage) {
      return res.status(400).json({ success: false, message: "No banner to delete" });
    }

    const publicId = extractPublicId(event.bannerImage);
    await deleteFromCloudinary(publicId);

    event.bannerImage = "";
    await event.save();

    await createAuditLog({
      user: req.user.id,
      action: "banner-deleted",
      entityType: "Event",
      entityId: event._id,
      req,
    });

    res.status(200).json({ success: true, message: "Event banner deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function uploadCompanyLogo(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const { id } = req.params;
    const company = await PlacementCompany.findById(id);

    if (!company) {
      return res.status(404).json({ success: false, message: "Company not found" });
    }

    if (company.logo) {
      const oldPublicId = extractPublicId(company.logo);
      await deleteFromCloudinary(oldPublicId);
    }

    const result = await uploadToCloudinary(req.file.buffer, "logos", `logo_${id}`);

    company.logo = result.secure_url;
    await company.save();

    res.status(200).json({
      success: true,
      message: "Company logo uploaded successfully",
      data: { logo: result.secure_url },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function viewResume(req, res) {
  try {
    const user = await User.findById(req.params.id).select("name email resumeUrl");
    if (!user || !user.resumeUrl) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }
    res.status(200).json({
      success: true,
      message: "Resume fetched successfully",
      data: { name: user.name, email: user.email, resumeUrl: user.resumeUrl },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}
