import { useState, useEffect, useCallback } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import StatsCard from "../../components/ui/StatsCard";
import { AnalyticsCharts, RecentActivityList } from "../../components/dashboard";
import Button from "../../components/ui/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";

const FacultyDashboard = () => {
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
        api.get("/dashboard/faculty"),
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
  const pendingEvents = stats.pendingEvents || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Review and approve pending events.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <StatsCard
          title="Pending Approvals"
          value={stats.pendingApprovals ?? stats.pending ?? "--"}
          color="yellow"
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatsCard
          title="Approved Events"
          value={stats.approvedEvents ?? stats.approved ?? "--"}
          color="green"
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatsCard
          title="Rejected Events"
          value={stats.rejectedEvents ?? stats.rejected ?? "--"}
          color="red"
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Approval Stats</h2>
          <AnalyticsCharts
            data={[
              { label: "Approved", value: stats.approvedEvents ?? stats.approved ?? 0 },
              { label: "Rejected", value: stats.rejectedEvents ?? stats.rejected ?? 0 },
              { label: "Pending", value: stats.pendingApprovals ?? stats.pending ?? 0 },
            ]}
            type="pie"
          />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Pending Events</h2>
          {pendingEvents.length === 0 ? (
            <p className="text-sm text-gray-400">No pending events</p>
          ) : (
            <div className="space-y-3">
              {pendingEvents.map((event) => (
                <div
                  key={event._id}
                  className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
                >
                  <h3 className="font-medium text-gray-900">{event.title}</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {event.club?.name && `by ${event.club.name}`}
                    {event.date && ` · ${new Date(event.date).toLocaleDateString()}`}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="primary">Approve</Button>
                    <Button size="sm" variant="danger">Reject</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Recent Activity</h2>
        <RecentActivityList activities={activities} loading={activitiesLoading} />
      </div>
    </div>
  );
};

export default FacultyDashboard;
