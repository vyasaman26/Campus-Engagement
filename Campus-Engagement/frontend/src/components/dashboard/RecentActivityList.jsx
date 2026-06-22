import { useNavigate } from "react-router-dom";
import ActivityCard from "../activity/ActivityCard";
import LoadingSpinner from "../ui/LoadingSpinner";
import EmptyState from "../ui/EmptyState";

const RecentActivityList = ({
  activities,
  loading,
  maxItems = 5,
}) => {
  const navigate = useNavigate();
  const displayed = activities?.slice(0, maxItems) || [];

  if (loading) {
    return (
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">
          Recent Activity
        </h3>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-gray-900">
        Recent Activity
      </h3>
      {displayed.length === 0 ? (
        <EmptyState
          title="No recent activity"
          description="Activity from users will appear here."
        />
      ) : (
        <div className="space-y-3">
          {displayed.map((activity) => (
            <ActivityCard key={activity._id} activity={activity} />
          ))}
        </div>
      )}
      {activities?.length > maxItems && (
        <div className="mt-4 border-t pt-3 text-center">
          <button
            onClick={() => navigate("/activity")}
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            View All Activity
          </button>
        </div>
      )}
    </div>
  );
};

export default RecentActivityList;
