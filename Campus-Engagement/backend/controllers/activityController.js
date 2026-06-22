import Activity from "../models/Activity.js";

const getActivities = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { entityType, action } = req.query;

    const filter = {};

    if (entityType) {
      filter.entityType = entityType;
    }

    if (action) {
      filter.action = action;
    }

    if (req.user.role === "student" || req.user.role === "club") {
      filter.user = req.user.id;
    } else if (req.user.role === "faculty") {
      filter.$or = [
        { user: req.user.id },
        { entityType: "Event" },
      ];
    } else if (req.user.role === "placement") {
      filter.entityType = { $in: ["Job", "Application", "Company"] };
    }

    const activities = await Activity.find(filter)
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Activity.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: "Activities fetched successfully",
      data: {
        activities,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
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

export { getActivities };
