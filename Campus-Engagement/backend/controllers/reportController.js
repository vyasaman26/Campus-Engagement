import Event from "../models/events.js";
import EventRegistration from "../models/EventRegistration.js";


export async function getEventParticipationReport(req, res) {
  try {
    const events = await Event.find({ status: "approved" })
      .populate("organizerClub", "name email")
      .sort({ date: -1 });

    const report = await Promise.all(
      events.map(async (event) => {
        const registrations = await EventRegistration.find({ event: event._id, status: "registered" })
          .populate("student", "name email branch");
        return {
          _id: event._id,
          title: event.title,
          date: event.date,
          venue: event.venue,
          category: event.category,
          organizer: event.organizerClub?.name || "Unknown",
          maxParticipants: event.maxParticipants,
          totalRegistrations: registrations.length,
          participants: registrations.map((r) => ({
            name: r.student?.name || "Unknown",
            email: r.student?.email || "",
            branch: r.student?.branch || "",
            registeredAt: r.registeredAt,
          })),
        };
      }),
    );

    res.status(200).json({ success: true, message: "Report generated", data: report });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function getEventRegistrationReport(req, res) {
  try {
    const events = await Event.find().populate("organizerClub", "name email").sort({ createdAt: -1 });

    const report = await Promise.all(
      events.map(async (event) => {
        const totalRegistrations = await EventRegistration.countDocuments({ event: event._id });
        const activeRegistrations = await EventRegistration.countDocuments({ event: event._id, status: "registered" });
        const cancelledRegistrations = await EventRegistration.countDocuments({ event: event._id, status: "cancelled" });
        return {
          _id: event._id,
          title: event.title,
          status: event.status,
          category: event.category,
          organizer: event.organizerClub?.name || "Unknown",
          maxParticipants: event.maxParticipants,
          totalRegistrations,
          activeRegistrations,
          cancelledRegistrations,
          fillRate: event.maxParticipants > 0 ? Math.round((activeRegistrations / event.maxParticipants) * 100) : 0,
        };
      }),
    );

    res.status(200).json({ success: true, message: "Report generated", data: report });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function getEventStatisticsReport(req, res) {
  try {
    const [
      totalEvents,
      pendingEvents,
      approvedEvents,
      rejectedEvents,
      totalRegistrations,
      categoryStats,
    ] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ status: "pending" }),
      Event.countDocuments({ status: "approved" }),
      Event.countDocuments({ status: "rejected" }),
      EventRegistration.countDocuments({ status: "registered" }),
      Event.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    const monthlyRegistrations = await EventRegistration.aggregate([
      { $match: { status: "registered" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]);

    res.status(200).json({
      success: true,
      message: "Report generated",
      data: {
        totalEvents,
        pendingEvents,
        approvedEvents,
        rejectedEvents,
        totalRegistrations,
        categoryStats,
        monthlyRegistrations,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}


