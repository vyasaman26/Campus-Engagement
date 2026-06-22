import { useState, useEffect, useCallback } from "react";
import api from "../../api/axios";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";
import toast from "react-hot-toast";

const MyRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get("/events/my-registrations");
      setRegistrations(res.data || []);
    } catch {
      setRegistrations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.delete(`/events/${cancelTarget.event?._id || cancelTarget.event}/register`);
      toast.success("Registration cancelled");
      setCancelTarget(null);
      fetchRegistrations();
    } catch {
      toast.error("Failed to cancel registration");
    } finally {
      setCancelling(false);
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
        <h1 className="text-2xl font-bold text-gray-900">My Registrations</h1>
        <p className="mt-1 text-sm text-gray-500">Events you have registered for</p>
      </div>

      {registrations.length === 0 ? (
        <EmptyState title="No registrations" description="You haven't registered for any events yet" />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {registrations.map((reg) => {
            const event = reg.event || {};
            const isPast = new Date(event.date) < new Date();
            return (
              <div key={reg._id} className="rounded-lg border border-gray-200 bg-white shadow-sm">
                {event.bannerImage && (
                  <img src={event.bannerImage} alt={event.title} className="h-36 w-full rounded-t-lg object-cover" />
                )}
                <div className="p-5">
                  <div className="mb-2 flex items-center gap-2">
                    {event.category && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 capitalize">
                        {event.category}
                      </span>
                    )}
                    {isPast && (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">Past</span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{event.title || "Unknown Event"}</h3>
                  <p className="mt-1 text-sm text-gray-600 line-clamp-2">{event.description}</p>
                  <div className="mt-3 space-y-1 text-xs text-gray-500">
                    <p>{formatDate(event.date)} at {event.time}</p>
                    <p>{event.venue}</p>
                    <p>by {event.organizerClub?.name || "Club"}</p>
                    <p>Registered: {reg.registeredAt ? formatDate(reg.registeredAt) : ""}</p>
                  </div>
                  <div className="mt-4">
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={isPast}
                      onClick={() => setCancelTarget(reg)}
                    >
                      {isPast ? "Ended" : "Cancel Registration"}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel Registration" size="sm">
        {cancelTarget && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Cancel your registration for <strong>{cancelTarget.event?.title || "this event"}</strong>?
            </p>
            <p className="text-xs text-gray-500">This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setCancelTarget(null)}>Keep</Button>
              <Button variant="danger" size="sm" loading={cancelling} onClick={handleCancel}>Cancel Registration</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyRegistrations;
