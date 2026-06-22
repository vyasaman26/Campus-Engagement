import { useState, useEffect, useCallback } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import SearchBar from "../../components/ui/SearchBar";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";
import toast from "react-hot-toast";

const CATEGORIES = ["technical", "cultural", "sports", "workshop", "placement", "other"];

const EventsList = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registering, setRegistering] = useState(false);
  const [registeredEventIds, setRegisteredEventIds] = useState(new Set());

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      const { data: res } = await api.get("/events", { params });
      setEvents(res.data || []);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  const fetchRegistrations = useCallback(async () => {
    try {
      const { data: res } = await api.get("/events/my-registrations");
      const ids = new Set((res.data || []).map((reg) => reg.event?._id));
      setRegisteredEventIds(ids);
    } catch {
      setRegisteredEventIds(new Set());
    }
  }, []);

  useEffect(() => {
    fetchEvents();
    fetchRegistrations();
  }, [fetchEvents, fetchRegistrations]);

  const handleRegister = async () => {
    if (!selectedEvent) return;
    setRegistering(true);
    try {
      await api.post(`/events/${selectedEvent._id}/register`);
      toast.success("Registered successfully!");
      setSelectedEvent(null);
      fetchEvents();
    } catch {
      toast.error("Registration failed");
    } finally {
      setRegistering(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short", year: "numeric", month: "short", day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Events</h1>
        <p className="mt-1 text-sm text-gray-500">Browse and register for campus events</p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search events..." />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : events.length === 0 ? (
        <EmptyState title="No events found" description={search || category ? "Try changing your filters" : "No events are available right now"} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const isFull = event.registrationCount >= event.maxParticipants;
            const isPast = new Date(event.date) < new Date();
            const isRegistered = registeredEventIds.has(event._id);
            return (
              <div
                key={event._id}
                className="rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {event.bannerImage && (
                  <img src={event.bannerImage} alt={event.title} className="h-40 w-full rounded-t-lg object-cover" />
                )}
                <div className="p-5">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 capitalize">
                      {event.category}
                    </span>
                    {isRegistered && (
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">Registered</span>
                    )}
                    {isPast && (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">Past</span>
                    )}
                    {isFull && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-600">Full</span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-gray-600">{event.description}</p>
                  <div className="mt-3 space-y-1 text-xs text-gray-500">
                    <p className="flex items-center gap-1">
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      {formatDate(event.date)} at {event.time}
                    </p>
                    <p className="flex items-center gap-1">
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      {event.venue}
                    </p>
                    <p className="flex items-center gap-1">
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      {event.organizerClub?.name || "Club"}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {event.registrationCount}/{event.maxParticipants} registered
                    </span>
                    <Button
                      size="sm"
                      variant={isFull || isPast || isRegistered ? "secondary" : "primary"}
                      disabled={isFull || isPast || isRegistered}
                      onClick={() => setSelectedEvent(event)}
                    >
                      {isPast ? "Ended" : isFull ? "Full" : isRegistered ? "Registered" : "Register"}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={!!selectedEvent} onClose={() => setSelectedEvent(null)} title="Confirm Registration" size="sm">
        {selectedEvent && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Register for <strong>{selectedEvent.title}</strong>?
            </p>
            <p className="text-xs text-gray-500">
              {formatDate(selectedEvent.date)} at {selectedEvent.time} · {selectedEvent.venue}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedEvent(null)}>Cancel</Button>
              <Button size="sm" loading={registering} onClick={handleRegister}>Confirm</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EventsList;
