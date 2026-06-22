import { useState, useEffect } from "react";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";
import toast from "react-hot-toast";

const statusColors = {
  Applied: "bg-blue-100 text-blue-700",
  Shortlisted: "bg-yellow-100 text-yellow-700",
  Interview: "bg-purple-100 text-purple-700",
  Selected: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
};

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/my-applications");
      setApplications(data.data || []);
    } catch { } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplications(); }, []);

  const handleWithdraw = async (id) => {
    if (!window.confirm("Withdraw this application?")) return;
    try {
      await api.delete(`/my-applications/${id}`);
      toast.success("Application withdrawn");
      fetchApplications();
    } catch { }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="My Applications" subtitle="Track your job applications" />

      {applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          description="Browse job openings and apply to get started"
          action={<Button onClick={() => window.location.href = "/jobs"}>Browse Jobs</Button>}
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app._id} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{app.job?.title}</h3>
                  <p className="text-sm text-gray-600">{app.job?.company?.name}{app.job?.location ? ` - ${app.job.location}` : ""}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-sm font-medium ${statusColors[app.status] || "bg-gray-100 text-gray-700"}`}>
                    {app.status}
                  </span>
                  {app.status === "Applied" && (
                    <Button variant="danger" size="sm" onClick={() => handleWithdraw(app._id)}>
                      Withdraw
                    </Button>
                  )}
                </div>
              </div>
              <div className="mt-3 text-sm text-gray-500">
                <p>Applied: {new Date(app.appliedAt).toLocaleDateString()}</p>
                {app.remarks && <p className="mt-1">Remarks: {app.remarks}</p>}
                {app.job?.jobType && <span className="mt-1 inline-block rounded bg-gray-100 px-2 py-0.5 text-xs">{app.job.jobType}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
