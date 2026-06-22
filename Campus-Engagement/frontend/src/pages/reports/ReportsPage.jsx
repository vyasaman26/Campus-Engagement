import { useState } from "react";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import DataTable from "../../components/ui/DataTable";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import toast from "react-hot-toast";

const reportTypes = [
  { id: "event-participation", label: "Event Participation", desc: "List of all approved events with participant details" },
  { id: "event-registrations", label: "Event Registrations", desc: "Registration stats per event with fill rates" },
  { id: "event-statistics", label: "Event Statistics", desc: "Overall event analytics and trends" },
  { id: "company", label: "Company Report", desc: "Company-wise job and selection stats", role: "placement" },
  { id: "application", label: "Application Report", desc: "All placement applications with filters", role: "placement" },
  { id: "selection", label: "Selection Report", desc: "Status distribution and branch-wise selection", role: "placement" },
];

const ReportsPage = () => {
  const [activeReport, setActiveReport] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const reportPaths = {
    "event-participation": "events/participation",
    "event-registrations": "events/registrations",
    "event-statistics": "events/statistics",
    "company": "placement/companies",
    "application": "placement/applications",
    "selection": "placement/selection",
  };

  const fetchReport = async (type) => {
    setActiveReport(type);
    setLoading(true);
    setData(null);
    try {
      const path = reportPaths[type];
      const { data: res } = await api.get(`/reports/${path}`);
      setData(res.data || []);
    } catch {
      toast.error("Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  const getColumns = (type) => {
    if (!data || !Array.isArray(data) || data.length === 0) return [];
    const sample = data[0];
    return Object.keys(sample).filter((k) => k !== "_id").map((k) => ({
      key: k,
      label: k.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase()),
      render: (val) => {
        if (val === null || val === undefined) return "-";
        if (typeof val === "object") return JSON.stringify(val);
        if (typeof val === "boolean") return val ? "Yes" : "No";
        return String(val);
      },
    }));
  };

  const stripId = (rows) => {
    if (!Array.isArray(rows)) return [];
    return rows.map(({ _id, ...rest }) => rest);
  };

  const handleExportPDF = async () => {
    if (!data || !activeReport) return;
    setExporting(true);
    try {
      const reportType = reportTypes.find((r) => r.id === activeReport);
      const columns = getColumns(activeReport).map((c) => c.key);
      const res = await api.post("/export/pdf", {
        reportData: stripId(Array.isArray(data) ? data : []),
        title: reportType?.label || "Report",
        columns,
      }, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeReport}-report.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("PDF export failed");
    } finally {
      setExporting(false);
    }
  };

  const handleExportExcel = async () => {
    if (!data || !activeReport) return;
    setExporting(true);
    try {
      const reportType = reportTypes.find((r) => r.id === activeReport);
      const columns = getColumns(activeReport).map((c) => c.key);
      const res = await api.post("/export/excel", {
        reportData: stripId(Array.isArray(data) ? data : []),
        title: reportType?.label || "Report",
        columns,
      }, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeReport}-report.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Excel export failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Generate and export reports" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reportTypes.map((rt) => (
          <button
            key={rt.id}
            onClick={() => fetchReport(rt.id)}
            className={`rounded-lg border p-4 text-left transition hover:shadow-md ${
              activeReport === rt.id ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white"
            }`}
          >
            <h3 className="font-semibold text-gray-900">{rt.label}</h3>
            <p className="mt-1 text-sm text-gray-500">{rt.desc}</p>
          </button>
        ))}
      </div>

      {loading && <LoadingSpinner />}

      {data && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              {reportTypes.find((r) => r.id === activeReport)?.label}
            </h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" loading={exporting} onClick={handleExportPDF}>
                Export PDF
              </Button>
              <Button variant="outline" size="sm" loading={exporting} onClick={handleExportExcel}>
                Export Excel
              </Button>
            </div>
          </div>
          {Array.isArray(data) ? (
            <DataTable columns={getColumns(activeReport)} data={data} />
          ) : (
            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <pre className="overflow-auto text-sm text-gray-700">{JSON.stringify(data, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
