import Event from "../models/events.js";
import EventRegistration from "../models/EventRegistration.js";
import mongoose from "mongoose";
import { notifyAndLog } from "../services/notificationService.js";
import { createAuditLog } from "../services/auditService.js";
import { sendEventApprovedEmail, sendEventRejectedEmail, sendEventRegistrationEmail } from "../services/emailTriggerService.js";

const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      venue,
      date,
      time,
      maxParticipants,
      bannerImage,
      category,
    } = req.body;

    if (!title || title.length < 5 || title.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Title must be between 5 and 100 characters",
      });
    }

    if (!description || description.length < 20) {
      return res.status(400).json({
        success: false,
        message: "Description must be at least 20 characters",
      });
    }

    if (!venue) {
      return res.status(400).json({
        success: false,
        message: "Venue is required",
      });
    }

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Date is required",
      });
    }

    const eventDate = new Date(date);
    if (eventDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Event date must be in the future",
      });
    }

    if (!time) {
      return res.status(400).json({
        success: false,
        message: "Time is required",
      });
    }

    if (!maxParticipants || maxParticipants < 1) {
      return res.status(400).json({
        success: false,
        message: "Max participants must be at least 1",
      });
    }

    const event = await Event.create({
      title,
      description,
      venue,
      date: eventDate,
      time,
      maxParticipants,
      bannerImage: bannerImage || "",
      category: category || "other",
      organizerClub: req.user.id,
    });

    await notifyAndLog({
      recipient: req.user.id,
      title: "Event Created",
      message: `Your event "${event.title}" has been created and is pending approval.`,
      type: "event",
      referenceId: event._id,
      referenceType: "Event",
      user: req.user.id,
      action: "created",
      entityType: "Event",
      entityId: event._id,
      description: `Event "${event.title}" was created by ${req.user.id}`,
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (event.organizerClub.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this event",
      });
    }

    if (event.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Cannot edit an event that has been reviewed",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "venue",
      "date",
      "time",
      "maxParticipants",
      "bannerImage",
      "category",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "date" && req.body.date) {
          const newDate = new Date(req.body.date);
          if (newDate <= new Date()) {
            return;
          }
          event[field] = newDate;
        } else {
          event[field] = req.body[field];
        }
      }
    });

    if (req.body.date) {
      const newDate = new Date(req.body.date);
      if (newDate <= new Date()) {
        return res.status(400).json({
          success: false,
          message: "Event date must be in the future",
        });
      }
      event.date = newDate;
    }

    await event.save();

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (event.organizerClub.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this event",
      });
    }

    if (event.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete an event that has been reviewed",
      });
    }

    await EventRegistration.deleteMany({ event: id });
    await Event.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizerClub: req.user.id })
      .populate("organizerClub", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Events fetched successfully",
      data: events,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const getPendingEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: "pending" })
      .populate("organizerClub", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Pending events fetched successfully",
      data: events,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const approveEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (event.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Event has already been reviewed",
      });
    }

    event.status = "approved";
    event.facultyReviewer = req.user.id;
    await event.save();

    await notifyAndLog({
      recipient: event.organizerClub,
      title: "Event Approved",
      message: `Your event "${event.title}" has been approved.`,
      type: "event",
      referenceId: event._id,
      referenceType: "Event",
      user: req.user.id,
      action: "approved",
      entityType: "Event",
      entityId: event._id,
      description: `Event "${event.title}" was approved by ${req.user.id}`,
    });

    await createAuditLog({
      user: req.user.id,
      action: "event-approved",
      entityType: "Event",
      entityId: event._id,
      metadata: { eventTitle: event.title },
      req,
    });

    sendEventApprovedEmail(event.organizerClub, event);

    res.status(200).json({
      success: true,
      message: "Event approved successfully",
      data: event,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const rejectEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { remarks } = req.body;

    if (!remarks || remarks.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Remarks are required when rejecting an event",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (event.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Event has already been reviewed",
      });
    }

    event.status = "rejected";
    event.facultyReviewer = req.user.id;
    event.facultyRemarks = remarks;
    await event.save();

    await notifyAndLog({
      recipient: event.organizerClub,
      title: "Event Rejected",
      message: `Your event "${event.title}" has been rejected. Remarks: ${remarks}`,
      type: "event",
      referenceId: event._id,
      referenceType: "Event",
      user: req.user.id,
      action: "rejected",
      entityType: "Event",
      entityId: event._id,
      description: `Event "${event.title}" was rejected. Reason: ${remarks}`,
    });

    await createAuditLog({
      user: req.user.id,
      action: "event-rejected",
      entityType: "Event",
      entityId: event._id,
      metadata: { eventTitle: event.title, remarks },
      req,
    });

    sendEventRejectedEmail(event.organizerClub, event, remarks);

    res.status(200).json({
      success: true,
      message: "Event rejected successfully",
      data: event,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const getApprovedEvents = async (req, res) => {
  try {
    const { category, date, search } = req.query;

    const filter = { status: "approved" };

    if (category) {
      filter.category = category;
    }

    if (date) {
      const searchDate = new Date(date);
      const nextDay = new Date(searchDate);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.date = { $gte: searchDate, $lt: nextDay };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    let events = await Event.find(filter)
      .populate("organizerClub", "name email")
      .sort({ date: 1 });

    const now = new Date();
    events.sort((a, b) => {
      const aPast = new Date(a.date) < now;
      const bPast = new Date(b.date) < now;
      if (aPast && !bPast) return 1;
      if (!aPast && bPast) return -1;
      return new Date(a.date) - new Date(b.date);
    });

    res.status(200).json({
      success: true,
      message: "Approved events fetched successfully",
      data: events,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const getEventDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id)
      .populate("organizerClub", "name email")
      .populate("facultyReviewer", "name email");

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (event.status !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Event is not yet approved",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event details fetched successfully",
      data: event,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const registerForEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const studentId = req.user.id;

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (event.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Event is not yet approved for registration",
      });
    }

    const now = new Date();
    if (new Date(event.date) < now) {
      return res.status(400).json({
        success: false,
        message: "Registration period has ended",
      });
    }

    if (event.registrationCount >= event.maxParticipants) {
      return res.status(400).json({
        success: false,
        message: "Event has reached maximum participants",
      });
    }

    const existingReg = await EventRegistration.findOne({
      student: studentId,
      event: id,
    });

    if (existingReg) {
      if (existingReg.status === "registered") {
        return res.status(400).json({
          success: false,
          message: "You are already registered for this event",
        });
      }

      existingReg.status = "registered";
      existingReg.registeredAt = new Date();
      await existingReg.save();

      event.registrationCount += 1;
      await event.save();

      await notifyAndLog({
        recipient: studentId,
        title: "Event Registration Successful",
        message: `You have successfully registered for "${event.title}".`,
        type: "event",
        referenceId: event._id,
        referenceType: "Event",
        user: studentId,
        action: "registered",
        entityType: "Event",
        entityId: event._id,
        description: `Registered for event "${event.title}"`,
      });

      await createAuditLog({
        user: studentId,
        action: "event-registered",
        entityType: "Event",
        entityId: event._id,
        metadata: { eventTitle: event.title, reRegistration: true },
        req,
      });

      sendEventRegistrationEmail(studentId, event);

      return res.status(200).json({
        success: true,
        message: "Registered for event successfully",
        data: existingReg,
      });
    }

    const registration = await EventRegistration.create({
      student: studentId,
      event: id,
    });

    event.registrationCount += 1;
    await event.save();

    await notifyAndLog({
      recipient: studentId,
      title: "Event Registration Successful",
      message: `You have successfully registered for "${event.title}".`,
      type: "event",
      referenceId: event._id,
      referenceType: "Event",
      user: studentId,
      action: "registered",
      entityType: "Event",
      entityId: event._id,
      description: `Registered for event "${event.title}"`,
    });

    await createAuditLog({
      user: studentId,
      action: "event-registered",
      entityType: "Event",
      entityId: event._id,
      metadata: { eventTitle: event.title },
      req,
    });

    sendEventRegistrationEmail(studentId, event);

    res.status(200).json({
      success: true,
      message: "Registered for event successfully",
      data: registration,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "You are already registered for this event",
      });
    }
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const cancelRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const studentId = req.user.id;

    const registration = await EventRegistration.findOne({
      student: studentId,
      event: id,
      status: "registered",
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "You are not registered for this event",
      });
    }

    registration.status = "cancelled";
    await registration.save();

    await Event.findByIdAndUpdate(id, { $inc: { registrationCount: -1 } });

    res.status(200).json({
      success: true,
      message: "Registration cancelled successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await EventRegistration.find({
      student: req.user.id,
      status: "registered",
    })
      .populate({
        path: "event",
        populate: { path: "organizerClub", select: "name email" },
      })
      .sort({ registeredAt: -1 });

    res.status(200).json({
      success: true,
      message: "Registrations fetched successfully",
      data: registrations,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

export {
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
};
