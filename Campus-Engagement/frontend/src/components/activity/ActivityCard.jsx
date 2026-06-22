const getRelativeTime = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return "just now";
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? "s" : ""} ago`;
  if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString();
};

const entityIcons = {
  Event: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  Job: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  Application: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  User: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  Company: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  ),
};

const entityColors = {
  Event: "bg-blue-100 text-blue-800",
  Job: "bg-purple-100 text-purple-800",
  Application: "bg-green-100 text-green-800",
  User: "bg-yellow-100 text-yellow-800",
  Company: "bg-orange-100 text-orange-800",
};

const roleColors = {
  student: "bg-green-100 text-green-800",
  club: "bg-blue-100 text-blue-800",
  faculty: "bg-purple-100 text-purple-800",
  placement: "bg-orange-100 text-orange-800",
  admin: "bg-red-100 text-red-800",
};

const ActivityCard = ({ activity }) => {
  const IconComponent =
    entityIcons[activity.entityType] || entityIcons.Event;
  const entityColor = entityColors[activity.entityType] || entityColors.Event;
  const roleColor = roleColors[activity.user?.role] || roleColors.student;

  return (
    <div className="flex items-start gap-4 rounded-lg border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div
        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${entityColor}`}
      >
        {IconComponent}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-medium text-gray-900">
            {activity.user?.name || "Unknown"}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${roleColor}`}
          >
            {activity.user?.role || "user"}
          </span>
          <span className="text-sm text-gray-500">{activity.action}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${entityColor}`}
          >
            {activity.entityType}
          </span>
        </div>
        {activity.description && (
          <p className="mt-1 text-sm text-gray-600">{activity.description}</p>
        )}
        <p className="mt-1 text-xs text-gray-400">
          {getRelativeTime(activity.createdAt)}
        </p>
      </div>
    </div>
  );
};

export default ActivityCard;
