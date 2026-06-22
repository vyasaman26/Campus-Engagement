import { useState, useEffect, useCallback } from "react";
import api from "../../api/axios";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";
import toast from "react-hot-toast";

const PendingEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionTarget, setActionTarget] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [processing, setProcessing] = useState(false);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get("/events/pending");
      setEvents(res.data || []);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const openAction = (event, type) => {
    setActionTarget(event);
    setActionType(type);
    setRemarks("");
  };

  const handleAction = async () => {
    if (!actionTarget) return;
    setProcessing(true);
    try {
      if (actionType === "approve") {
        await api.patch(`/events/${actionTarget._id}/approve`);
        toast.success("Event approved");
      } else {
        if (!remarks.trim()) {
          toast.error("Remarks are required when rejecting");
          setProcessing(false);
          return;
        }
        await api.patch(`/events/${actionTarget._id}/reject`, { remarks });
        toast.success("Event rejected");
      }
      setActionTarget(null);
      setActionType(null);
      fetchEvents();
    } catch {
      toast.error(actionType === "approve" ? "Failed to approve event" : "Failed to reject event");
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short", year: "numeric", month: "short", day: "numeric",
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pending Events</h1>
        <p className="mt-1 text-sm text-gray-500">Review and approve/reject event requests</p>
      </div>

      {events.length === 0 ? (
        <EmptyState title="No pending events" description="All events have been reviewed" />
      ) : (
        <div className="space-y-4">
          {events.map((event) => (
            <div key={event._id} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium capitalize text-yellow-800">
                      {event.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                  <p className="mt-1 text-sm text-gray-600 line-clamp-2">{event.description}</p>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-500">
                    <span>{formatDate(event.date)} at {event.time}</span>
                    <span>{event.venue}</span>
                    <span>by {event.organizerClub?.name || "Unknown Club"}</span>
                    <span>{event.registrationCount}/{event.maxParticipants} capacity</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="primary" onClick={() => openAction(event, "approve")}>Approve</Button>
                  <Button size="sm" variant="danger" onClick={() => openAction(event, "reject")}>Reject</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!actionTarget}
        onClose={() => { setActionTarget(null); setActionType(null); }}
        title={actionType === "approve" ? "Approve Event" : "Reject Event"}
        size="sm"
      >
        {actionTarget && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              {actionType === "approve"
                ? `Approve "${actionTarget.title}"?`
                : `Reject "${actionTarget.title}"?`
              }
            </p>
            {actionType === "reject" && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Remarks *</label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={3}
                  placeholder="Reason for rejection..."
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => { setActionTarget(null); setActionType(null); }}>Cancel</Button>
              <Button
                size="sm"
                variant={actionType === "approve" ? "primary" : "danger"}
                loading={processing}
                onClick={handleAction}
              >
                {actionType === "approve" ? "Approve" : "Reject"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PendingEvents;
