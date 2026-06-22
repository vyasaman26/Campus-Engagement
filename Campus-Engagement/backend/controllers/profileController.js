import User from "../models/user.js";
import { notifyAndLog } from "../services/notificationService.js";

const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      "branch",
      "department",
      "cgpa",
      "graduationYear",
      "skills",
      "resumeUrl",
      "phone",
      "profilePicture",
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.cgpa !== undefined) {
      if (updates.cgpa < 0 || updates.cgpa > 10) {
        return res.status(400).json({
          success: false,
          message: "CGPA must be between 0 and 10",
        });
      }
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await notifyAndLog({
      recipient: req.user.id,
      title: "Profile Updated",
      message: "Your profile has been updated successfully.",
      type: "system",
      referenceId: req.user.id,
      referenceType: "User",
      user: req.user.id,
      action: "updated",
      entityType: "User",
      entityId: req.user.id,
      description: "Profile updated",
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

export { updateProfile, getProfile };
