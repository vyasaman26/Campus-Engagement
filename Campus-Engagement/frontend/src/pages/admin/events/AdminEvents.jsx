import { useState, useEffect, useCallback } from "react";
import api from "../../../api/axios";
import StatsCard from "../../../components/ui/StatsCard";
import SearchBar from "../../../components/ui/SearchBar";
import Pagination from "../../../components/ui/Pagination";
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import EmptyState from "../../../components/ui/EmptyState";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      const { data: res } = await api.get("/admin/events/stats");
      setStats(res.data);
    } catch {
      setStats(null);
    }
  }, []);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;
      const { data: res } = await api.get("/admin/events", { params });
      setEvents(res.data?.events || []);
      setPagination(res.data?.pagination || null);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, categoryFilter]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, categoryFilter]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });
  };

  const filtered = events.filter((e) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (e.title || "").toLowerCase().includes(q) || (e.organizerClub?.name || "").toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">All Events</h1>
        <p className="mt-1 text-sm text-gray-500">Manage all campus events</p>
      </div>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <StatsCard title="Total Events" value={stats.totalEvents} color="blue" />
          <StatsCard title="Pending" value={stats.pendingEvents} color="yellow" />
          <StatsCard title="Approved" value={stats.approvedEvents} color="green" />
          <StatsCard title="Rejected" value={stats.rejectedEvents} color="red" />
          <StatsCard title="Registrations" value={stats.totalRegistrations} color="purple" />
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search events or clubs..." />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {["technical", "cultural", "sports", "workshop", "placement", "other"].map((c) => (
            <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState title="No events found" />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Organizer</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Registrations</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Reviewer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {filtered.map((event) => (
                <tr key={event._id} className="transition hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{event.title}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm capitalize text-gray-700">{event.category}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">{event.organizerClub?.name || "—"}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">{formatDate(event.date)}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">{event.registrationCount}/{event.maxParticipants}</td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[event.status] || "bg-gray-100 text-gray-800"}`}>
                      {event.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {event.facultyReviewer?.name || "—"}
                    {event.facultyRemarks && <span className="ml-1 text-red-500" title={event.facultyRemarks}>*</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pagination && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={setPage}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default AdminEvents;
