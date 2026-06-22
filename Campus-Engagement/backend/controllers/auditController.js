import AuditLog from "../models/AuditLog.js";

export async function getAuditLogs(req, res) {
  try {
    const { action, user, entityType, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (action) filter.action = action;
    if (user) filter.user = user;
    if (entityType) filter.entityType = entityType;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await AuditLog.countDocuments(filter);

    const logs = await AuditLog.find(filter)
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      message: "Audit logs fetched successfully",
      data: {
        logs,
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
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}

export async function getAuditLogActions(req, res) {
  const actions = [
    "login", "logout", "register",
    "event-created", "event-approved", "event-rejected", "event-updated", "event-deleted",
    "event-registered", "event-cancelled",
    "job-created", "job-updated", "job-deleted", "job-applied",
    "application-status-changed", "application-withdrawn",
    "company-created", "company-updated", "company-deleted",
    "profile-updated", "resume-uploaded", "resume-deleted",
    "banner-uploaded", "banner-deleted",
    "profile-picture-uploaded", "profile-picture-removed",
    "settings-updated", "password-reset",
  ];
  res.status(200).json({ success: true, message: "Actions fetched", data: actions });
}

export async function getAuditLogStats(req, res) {
  try {
    const totalLogs = await AuditLog.countDocuments();
    const actionDistribution = await AuditLog.aggregate([
      { $group: { _id: "$action", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]);
    const recentActivity = await AuditLog.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 30 },
    ]);

    res.status(200).json({
      success: true,
      message: "Stats fetched",
      data: { totalLogs, actionDistribution, recentActivity },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
}
