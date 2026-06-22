import Event from "../models/events.js";
import EventRegistration from "../models/EventRegistration.js";

const getAllEvents = async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (category) {
      filter.category = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const events = await Event.find(filter)
      .populate("organizerClub", "name email")
      .populate("facultyReviewer", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Event.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: "All events fetched successfully",
      data: {
        events,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

const getEventStatistics = async (req, res) => {
  try {
    const [
      totalEvents,
      pendingEvents,
      approvedEvents,
      rejectedEvents,
      totalRegistrations,
    ] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ status: "pending" }),
      Event.countDocuments({ status: "approved" }),
      Event.countDocuments({ status: "rejected" }),
      EventRegistration.countDocuments({ status: "registered" }),
    ]);

    res.status(200).json({
      success: true,
      message: "Event statistics fetched successfully",
      data: {
        totalEvents,
        pendingEvents,
        approvedEvents,
        rejectedEvents,
        totalRegistrations,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error happened",
    });
  }
};

export { getAllEvents, getEventStatistics };
