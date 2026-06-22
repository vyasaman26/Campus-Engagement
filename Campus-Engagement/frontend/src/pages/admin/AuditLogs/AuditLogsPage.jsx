import { useState, useEffect } from "react";
import api from "../../../api/axios";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Pagination from "../../../components/ui/Pagination";
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import EmptyState from "../../../components/ui/EmptyState";
const ACTION_OPTIONS = [
  "", "login", "logout", "register",
  "event-created", "event-approved", "event-rejected",
  "job-created", "job-applied", "application-status-changed",
  "resume-uploaded", "profile-picture-uploaded",
  "settings-updated",
];

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionFilter, setActionFilter] = useState("");
  const limit = 20;

  const fetchLogs = async (p, action) => {
    setLoading(true);
    try {
      const params = { page: p, limit };
      if (action) params.action = action;
      const { data } = await api.get("/audit-logs", { params });
      const responseData = data.data || {};
      setLogs(responseData.logs || []);
      setTotalPages(responseData.pagination?.totalPages || 1);
      setTotal(responseData.pagination?.total || 0);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(page, actionFilter);
  }, [page, actionFilter]);

  const columns = [
    {
      key: "user",
      label: "User",
      render: (val) => val?.name || val?.email || "System",
    },
    { key: "action", label: "Action", render: (val) => <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">{val}</span> },
    { key: "entityType", label: "Entity", render: (val) => val || "-" },
    {
      key: "createdAt",
      label: "Timestamp",
      render: (val) => val ? new Date(val).toLocaleString() : "-",
    },
    {
      key: "ip",
      label: "IP",
      render: (val) => val || "-",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Audit Logs" subtitle="System activity tracking" />

      <div className="flex items-center gap-4">
        <div className="w-64">
          <select
            value={actionFilter}
            onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Actions</option>
            {ACTION_OPTIONS.filter(Boolean).map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : logs.length === 0 ? (
        <EmptyState title="No audit logs found" />
      ) : (
        <>
          <DataTable columns={columns} data={logs} emptyMessage="No logs found" />
          <Pagination currentPage={page} totalPages={totalPages} total={total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default AuditLogsPage;
