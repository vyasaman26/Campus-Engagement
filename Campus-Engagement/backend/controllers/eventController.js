import Event from "../models/events.js";

const createEvent = async (req, res) => {
  try {
    const { title, description, date, venue } = req.body;
    const event = await Event.create({
      title,
      description,
      date,
      venue,
      createdBy: req.user.id,
    });
    res.status(201).json(event);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "some error happened",
    });
  }
};

const approveEvent = async (req, res) => {
  try {
    const { status } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(400).json({ message: "event not found" });
    }
    if (event.status === "approved" || event.status === "rejected") {
      return res.status(400).json({ message: "event already reviewed" });
    }

    if (status !== "approved" && status !== "rejected") {
      return res.status(400).json({ message: "invalid input" });
    }

    event.status = status;

    await event.save();

    res.status(200).json({
      message: `event ${status} successfully`,
      event,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "some error happened",
    });
  }
};

const getApprovedEvents = async (req, res) => {
  try {
    const approvedEvent = await Event.find({ status: "approved" });

    if (approvedEvent.length === 0) {
      return res.status(404).json({
        message: "there is no approved events",
      });
    }
    res.status(200).json({
      message: "all approved events :",
      approvedEvent,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "some error happened",
    });
  }
};
const getPendingEvents = async (req, res) => {
  try {
    const pendingEvents = await Event.find({ status: "pending" });

    res.status(200).json({
      message: "all pending events :",
      pendingEvents,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "some error happened",
    });
  }
};

const eventRegistration = async (req, res) => {
  try {
    const id = req.params.id;
    const studentId = req.user.id;
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: "no such event exist" });
    }
    if (event.status !== "approved") {
      return res
        .status(400)
        .json({ message: "you have to wait for event's approval" });
    }
    const alreadyRegistered = event.participants.some(
      (participant) => participant.toString() === studentId,
    );
    if (alreadyRegistered) {
      return res.status(400).json({ message: "already registered" });
    }
    event.participants.push(studentId);
    await event.save();
    res.status(200).json({
      message: "student registered",
      event,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "some error happened",
    });
  }
};

const getMyEvents = async (req, res) => {
  try {
    const id = req.user.id;
    const eventsByCurrentUser = await Event.find({ createdBy: id });
    if (eventsByCurrentUser.length === 0) {
      return res.status(404).json({ message: "no event created by you" });
    }
    res.status(200).json({ message: "your events", eventsByCurrentUser });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "some error happened",
    });
  }
};

const getParticipants = async (req, res) => {
  try {
    const id = req.params.id;
    const event = await Event.findById(id).populate(
      "participants",
      "name email role",
    );
    if (!event) {
      return res.status(404).json({ message: "no such event" });
    }

    res.status(200).json({
      message: "participants fetched successfully",
      participants: event.participants,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "some error happened",
    });
  }
};

const cancelEventRegistration = async (req, res) => {
  try {
    const id = req.params.id;
    const userId = req.user.id;
   
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: "no such event" });
    }

    const isExist = event.participants.some(
      (participant) => participant.toString() === userId,
    );

    if (!isExist) {
      return res.status(400).json({
        message: "you are not registered for this event",
      });
    }

    event.participants = event.participants.filter(
      (participant) => participant.toString() !== userId,
    );

    await event.save();
    res
      .status(200)
      .json({ message: "registration cancel successfully", event });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "some error happened",
    });
  }
};

const updateEvent = async (req, res) => {
  try {
    const id = req.params.id;
    const currentUser = req.user;
    const { title, description, date, venue } = req.body;
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: "event not found" });
    }

    const checkOwner = event.createdBy.toString() === currentUser.id;
    const isAdmin = currentUser.role === "admin";

    if (!checkOwner && !isAdmin) {
      return res
        .status(404)
        .json({ message: "you are not allowed to make changes" });
    }

    if (title) event.title = title;
    if (description) event.description = description;
    if (date) event.date = date;
    if (venue) event.venue = venue;

    await event.save();

    res.status(200).json({ message: "event successfully updated", event });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "some error happened",
    });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const id = req.params.id;
    const currentUser = req.user;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: "no such event is found" });
    }

    const isOwner = event.createdBy.toString() === currentUser.id;
    const isAdmin = currentUser.role.toString() === "admin";

    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ message: "you are not allowed to make changes" });
    }

    await Event.findByIdAndDelete(id);

    res.status(200).json({ message: "event has been deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "some error happened",
    });
  }
};

export {
  createEvent,
  approveEvent,
  getApprovedEvents,
  eventRegistration,
  getPendingEvents,
  getMyEvents,
  getParticipants,
  cancelEventRegistration,
  updateEvent,
  deleteEvent
};
