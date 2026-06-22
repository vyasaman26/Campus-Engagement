import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import PageHeader from "../components/ui/PageHeader";
import { ActivityList } from "../components/activity";
import Pagination from "../components/ui/Pagination";
import LoadingSpinner from "../components/ui/LoadingSpinner";

const ENTITY_TYPES = ["All", "Event", "Job", "Application", "User", "Company"];
const ACTIONS = ["All", "create", "update", "delete", "register", "approve", "reject", "apply"];

const ActivityFeedPage = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [entityType, setEntityType] = useState("All");
  const [action, setAction] = useState("All");

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (entityType !== "All") params.entityType = entityType.toLowerCase();
      if (action !== "All") params.action = action;
      const res = await api.get("/activity", { params });
      const d = res.data?.data || {};
      setActivities(d.activities || []);
      setTotalPages(d.pagination?.totalPages || 1);
      setTotal(d.pagination?.total || 0);
    } catch {
      setActivities([]);
    } finally {
      setLoading(false);
    }
  }, [page, entityType, action]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleEntityChange = (e) => {
    setEntityType(e.target.value);
    setPage(1);
  };

  const handleActionChange = (e) => {
    setAction(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Feed"
        subtitle="Track all activities"
      />

      <div className="flex flex-wrap gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Entity Type</label>
          <select
            value={entityType}
            onChange={handleEntityChange}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {ENTITY_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
          <select
            value={action}
            onChange={handleActionChange}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {ACTIONS.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
          <svg className="mb-3 h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm">No activities yet</p>
        </div>
      ) : (
        <ActivityList activities={activities} />
      )}

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
      />
    </div>
  );
};

export default ActivityFeedPage;
