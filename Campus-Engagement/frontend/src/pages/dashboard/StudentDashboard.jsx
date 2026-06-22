import { useState, useEffect, useCallback } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import StatsCard from "../../components/ui/StatsCard";
import { RecentActivityList } from "../../components/dashboard";
import LoadingSpinner from "../../components/ui/LoadingSpinner";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, actRes] = await Promise.all([
        api.get("/dashboard/student"),
        api.get("/activity?limit=5"),
      ]);
      setDashboard(dashRes.data);
      setActivities(actRes.data?.data?.activities || []);
    } catch {
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
      setActivitiesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-red-500">
        <p>{error}</p>
        <button onClick={fetchDashboard} className="mt-4 text-sm text-blue-600 hover:underline">
          Retry
        </button>
      </div>
    );
  }

  const stats = dashboard?.data || {};
  const upcomingEvents = stats.upcomingEvents || [];
  const recentNotifications = stats.recentNotifications || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Browse and register for campus events and placements.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Event Registrations"
          value={stats.totalEventRegistrations ?? stats.eventRegistrations ?? "--"}
          color="blue"
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        <StatsCard
          title="Job Applications"
          value={stats.jobApplications ?? stats.totalJobApplications ?? "--"}
          color="green"
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />
        <StatsCard
          title="Interview Count"
          value={stats.interviewCount ?? stats.interviews ?? "--"}
          color="purple"
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatsCard
          title="Selected Jobs"
          value={stats.selectedJobs ?? stats.selected ?? "--"}
          color="indigo"
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Upcoming Events</h2>
        {upcomingEvents.length === 0 ? (
          <p className="text-sm text-gray-400">No upcoming events</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((event) => (
              <div
                key={event._id}
                className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
              >
                <h3 className="font-medium text-gray-900">{event.title}</h3>
                <p className="mt-1 text-xs text-gray-500">
                  {event.date ? new Date(event.date).toLocaleDateString() : ""}
                  {event.location && ` · ${event.location}`}
                </p>
                {event.description && (
                  <p className="mt-2 text-sm text-gray-600 line-clamp-2">{event.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Recent Activity</h2>
          <RecentActivityList activities={activities} loading={activitiesLoading} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Recent Notifications</h2>
          {recentNotifications.length === 0 ? (
            <p className="text-sm text-gray-400">No notifications</p>
          ) : (
            <div className="space-y-2">
              {recentNotifications.slice(0, 5).map((n) => (
                <div
                  key={n._id}
                  className="rounded-lg border border-gray-200 bg-white p-3 text-sm"
                >
                  <p className="text-gray-900">{n.title || n.message}</p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                  </p>
                </div>
              ))}
              <a
                href="/notifications"
                className="inline-block mt-2 text-sm text-blue-600 hover:underline"
              >
                View All
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
