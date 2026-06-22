import Settings from "../models/Settings.js";
import { createAuditLog } from "../services/auditService.js";

export async function getSettings(req, res) {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.status(200).json({ success: true, message: "Settings fetched", data: settings });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function updateSettings(req, res) {
  try {
    const allowedFields = [
      "platformName", "contactEmail",
      "notifications", "placement", "events", "maintenance",
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    updates.updatedBy = req.user.id;

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create(updates);
    } else {
      Object.assign(settings, updates);
      await settings.save();
    }

    await createAuditLog({
      user: req.user.id,
      action: "settings-updated",
      entityType: "Settings",
      entityId: settings._id,
      metadata: { updatedFields: Object.keys(updates).filter((k) => k !== "updatedBy") },
      req,
    });

    res.status(200).json({ success: true, message: "Settings updated successfully", data: settings });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}
