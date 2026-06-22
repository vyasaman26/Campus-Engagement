import ActivityCard from "./ActivityCard";
import LoadingSpinner from "../ui/LoadingSpinner";
import EmptyState from "../ui/EmptyState";

const ActivityList = ({ activities, loading, emptyMessage }) => {
  if (loading) {
    return <LoadingSpinner />;
  }

  if (!activities || activities.length === 0) {
    return (
      <EmptyState
        title="No activity yet"
        description={emptyMessage || "Activity will appear here as things happen."}
      />
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <ActivityCard key={activity._id} activity={activity} />
      ))}
    </div>
  );
};

export default ActivityList;
