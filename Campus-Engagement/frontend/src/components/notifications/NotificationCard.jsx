import { useState, useEffect } from "react";

const typeColors = {
  event: "bg-blue-100 text-blue-800",
  placement: "bg-green-100 text-green-800",
  system: "bg-gray-100 text-gray-800",
};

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

const NotificationCard = ({ notification, onMarkRead }) => {
  const typeColor = typeColors[notification.type] || typeColors.system;

  return (
    <div
      onClick={() => onMarkRead?.(notification._id)}
      className={`flex cursor-pointer items-start gap-3 border-b border-gray-100 px-4 py-3 transition hover:bg-gray-50 ${!notification.isRead ? "bg-blue-50/30" : ""}`}
    >
      {!notification.isRead && (
        <div className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-blue-600" />
      )}
      {notification.isRead && <div className="mt-1.5 h-2 w-2 flex-shrink-0" />}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-gray-900">
            {notification.title}
          </p>
          <span
            className={`flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${typeColor}`}
          >
            {notification.type}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-sm text-gray-600">
          {notification.message}
        </p>
        <p className="mt-1 text-xs text-gray-400">
          {getRelativeTime(notification.createdAt)}
        </p>
      </div>
    </div>
  );
};

export default NotificationCard;
