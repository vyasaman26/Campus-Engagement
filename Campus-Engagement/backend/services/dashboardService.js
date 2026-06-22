import mongoose from "mongoose";
import User from "../models/user.js";
import Event from "../models/events.js";
import EventRegistration from "../models/EventRegistration.js";
import JobApplication from "../models/JobApplication.js";
import JobOpportunity from "../models/JobOpportunity.js";
import PlacementCompany from "../models/PlacementCompany.js";
import Notification from "../models/Notification.js";

export async function getStudentDashboard(userId) {
  try {
    const objectId = new mongoose.Types.ObjectId(userId);

    const [upcomingEventsAgg, totalRegistrations, totalApplications, interviewCount, selectedJobs, recentNotifications] =
      await Promise.all([
        EventRegistration.aggregate([
          { $match: { student: objectId, status: "registered" } },
          {
            $lookup: {
              from: "events",
              localField: "event",
              foreignField: "_id",
              as: "eventData",
            },
          },
          { $unwind: "$eventData" },
          { $match: { "eventData.date": { $gte: new Date() }, "eventData.status": "approved" } },
          { $sort: { "eventData.date": 1 } },
          {
            $project: {
              _id: 0,
              registrationId: "$_id",
              eventId: "$eventData._id",
              title: "$eventData.title",
              description: "$eventData.description",
              date: "$eventData.date",
              time: "$eventData.time",
              venue: "$eventData.venue",
              category: "$eventData.category",
              bannerImage: "$eventData.bannerImage",
            },
          },
        ]),
        EventRegistration.countDocuments({ student: objectId, status: "registered" }),
        JobApplication.countDocuments({ student: objectId }),
        JobApplication.countDocuments({ student: objectId, status: "Interview" }),
        JobApplication.countDocuments({ student: objectId, status: "Selected" }),
        Notification.find({ recipient: objectId })
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    return {
      upcomingEvents: upcomingEventsAgg,
      totalRegistrations,
      totalApplications,
      interviewCount,
      selectedJobs,
      recentNotifications,
    };
  } catch (error) {
    console.log(error);
    return {
      upcomingEvents: [],
      totalRegistrations: 0,
      totalApplications: 0,
      interviewCount: 0,
      selectedJobs: 0,
      recentNotifications: [],
    };
  }
}

export async function getClubDashboard(userId) {
  try {
    const objectId = new mongoose.Types.ObjectId(userId);

    const [eventStatusCounts, totalRegistrationsAgg] = await Promise.all([
      Event.aggregate([
        { $match: { organizerClub: objectId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Event.aggregate([
        { $match: { organizerClub: objectId } },
        {
          $lookup: {
            from: "eventregistrations",
            localField: "_id",
            foreignField: "event",
            as: "registrations",
          },
        },
        { $unwind: { path: "$registrations", preserveNullAndEmptyArrays: false } },
        { $match: { "registrations.status": "registered" } },
        { $count: "total" },
      ]),
    ]);

    const statusMap = {};
    eventStatusCounts.forEach((item) => {
      statusMap[item._id] = item.count;
    });

    return {
      totalEvents: eventStatusCounts.reduce((sum, item) => sum + item.count, 0),
      pendingEvents: statusMap["pending"] || 0,
      approvedEvents: statusMap["approved"] || 0,
      rejectedEvents: statusMap["rejected"] || 0,
      totalRegistrations: totalRegistrationsAgg.length > 0 ? totalRegistrationsAgg[0].total : 0,
    };
  } catch (error) {
    console.log(error);
    return {
      totalEvents: 0,
      pendingEvents: 0,
      approvedEvents: 0,
      rejectedEvents: 0,
      totalRegistrations: 0,
    };
  }
}

export async function getFacultyDashboard(userId) {
  try {
    const objectId = new mongoose.Types.ObjectId(userId);

    const [approvalStats, reviewerStats] = await Promise.all([
      Event.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Event.aggregate([
        { $match: { facultyReviewer: objectId } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const approvalMap = {};
    approvalStats.forEach((item) => {
      approvalMap[item._id] = item.count;
    });

    const reviewerMap = {};
    reviewerStats.forEach((item) => {
      reviewerMap[item._id] = item.count;
    });

    return {
      pendingApprovals: approvalMap["pending"] || 0,
      approvedEvents: approvalMap["approved"] || 0,
      rejectedEvents: approvalMap["rejected"] || 0,
      approvalStats: {
        pending: approvalMap["pending"] || 0,
        approved: approvalMap["approved"] || 0,
        rejected: approvalMap["rejected"] || 0,
      },
      reviewedByMe: {
        approved: reviewerMap["approved"] || 0,
        rejected: reviewerMap["rejected"] || 0,
        total: (reviewerMap["approved"] || 0) + (reviewerMap["rejected"] || 0),
      },
    };
  } catch (error) {
    console.log(error);
    return {
      pendingApprovals: 0,
      approvedEvents: 0,
      rejectedEvents: 0,
      approvalStats: { pending: 0, approved: 0, rejected: 0 },
      reviewedByMe: { approved: 0, rejected: 0, total: 0 },
    };
  }
}

export async function getPlacementDashboard(userId) {
  try {
    const [companyCounts, jobCounts, applicationCounts] = await Promise.all([
      PlacementCompany.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      JobOpportunity.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      JobApplication.aggregate([
        {
          $group: {
            _id: null,
            totalApplications: { $sum: 1 },
            shortlisted: {
              $sum: {
                $cond: [
                  { $in: ["$status", ["Shortlisted", "Interview", "Selected"]] },
                  1,
                  0,
                ],
              },
            },
            selected: {
              $sum: { $cond: [{ $eq: ["$status", "Selected"] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

    const companyMap = {};
    companyCounts.forEach((item) => { companyMap[item._id] = item.count; });

    const jobMap = {};
    jobCounts.forEach((item) => { jobMap[item._id] = item.count; });

    const appData = applicationCounts.length > 0 ? applicationCounts[0] : { totalApplications: 0, shortlisted: 0, selected: 0 };

    return {
      totalCompanies: companyCounts.reduce((sum, item) => sum + item.count, 0),
      activeCompanies: companyMap["active"] || 0,
      openJobs: jobMap["Open"] || 0,
      totalJobs: jobCounts.reduce((sum, item) => sum + item.count, 0),
      totalApplications: appData.totalApplications,
      shortlistedCandidates: appData.shortlisted,
      selectedCandidates: appData.selected,
    };
  } catch (error) {
    console.log(error);
    return {
      totalCompanies: 0,
      activeCompanies: 0,
      openJobs: 0,
      totalJobs: 0,
      totalApplications: 0,
      shortlistedCandidates: 0,
      selectedCandidates: 0,
    };
  }
}

export async function getAdminDashboard(userId) {
  try {
    const [userCounts, eventCount, companyCount, applicationCount] = await Promise.all([
      User.aggregate([
        { $group: { _id: "$role", count: { $sum: 1 } } },
      ]),
      Event.countDocuments(),
      PlacementCompany.countDocuments(),
      JobApplication.countDocuments(),
    ]);

    const roleMap = {};
    userCounts.forEach((item) => {
      roleMap[item._id] = item.count;
    });

    return {
      totalUsers: userCounts.reduce((sum, item) => sum + item.count, 0),
      totalStudents: roleMap["student"] || 0,
      totalClubs: roleMap["club"] || 0,
      totalFaculty: roleMap["faculty"] || 0,
      totalPlacement: roleMap["placement"] || 0,
      totalEvents: eventCount,
      totalCompanies: companyCount,
      totalApplications: applicationCount,
    };
  } catch (error) {
    console.log(error);
    return {
      totalUsers: 0,
      totalStudents: 0,
      totalClubs: 0,
      totalFaculty: 0,
      totalPlacement: 0,
      totalEvents: 0,
      totalCompanies: 0,
      totalApplications: 0,
    };
  }
}
