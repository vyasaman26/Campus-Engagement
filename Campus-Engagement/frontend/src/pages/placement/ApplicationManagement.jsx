import { useState, useEffect } from "react";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import FormField from "../../components/ui/FormField";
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

const ApplicationManagement = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedApp, setSelectedApp] = useState(null);
  const [updateModal, setUpdateModal] = useState(false);
  const [updateForm, setUpdateForm] = useState({ status: "", remarks: "" });

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const params = statusFilter ? `?status=${statusFilter}` : "";
      const { data } = await api.get(`/placement/applications${params}`);
      setApplications(data.data || []);
    } catch { } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplications(); }, [statusFilter]);

  const openUpdate = (app) => {
    setSelectedApp(app);
    setUpdateForm({ status: app.status, remarks: app.remarks || "" });
    setUpdateModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/placement/applications/${selectedApp._id}/status`, updateForm);
      toast.success("Status updated");
      setUpdateModal(false);
      fetchApplications();
    } catch { }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Applications"
        subtitle="Review and manage student applications"
      />

      <div className="flex gap-2">
        {["", "Applied", "Shortlisted", "Interview", "Selected", "Rejected"].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${statusFilter === s ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
          >
            {s || "All"}
          </button>
        ))}
      </div>

      {applications.length === 0 ? (
        <EmptyState title="No applications found" description={statusFilter ? `No applications with status "${statusFilter}"` : "No applications yet"} />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Job</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Company</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Applied</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {applications.map((app) => (
                <tr key={app._id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{app.student?.name || "Unknown"}</div>
                    <div className="text-xs text-gray-500">{app.student?.branch} | CGPA: {app.student?.cgpa}</div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{app.job?.title}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{app.job?.company?.name}</td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[app.status] || "bg-gray-100 text-gray-700"}`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {new Date(app.appliedAt).toLocaleDateString()}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <Button variant="outline" size="sm" onClick={() => openUpdate(app)}>Update Status</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={updateModal} onClose={() => setUpdateModal(false)} title="Update Application Status">
        <form onSubmit={handleUpdate} className="space-y-4">
          {selectedApp && (
            <div className="rounded-lg bg-gray-50 p-3 text-sm">
              <p><strong>Student:</strong> {selectedApp.student?.name}</p>
              <p><strong>Job:</strong> {selectedApp.job?.title} at {selectedApp.job?.company?.name}</p>
            </div>
          )}
          <FormField label="Status" required>
            <select value={updateForm.status} onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })} required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none">
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </FormField>
          <FormField label="Remarks">
            <textarea value={updateForm.remarks} onChange={(e) => setUpdateForm({ ...updateForm, remarks: e.target.value })} rows={3} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setUpdateModal(false)}>Cancel</Button>
            <Button type="submit">Update</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ApplicationManagement;
