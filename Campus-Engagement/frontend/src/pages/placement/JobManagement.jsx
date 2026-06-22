import { useState, useEffect } from "react";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import FormField from "../../components/ui/FormField";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";
import toast from "react-hot-toast";

const initialForm = {
  company: "", title: "", description: "", location: "", jobType: "Full Time",
  package: "", skillsRequired: "", eligibleBranches: "", minimumCGPA: 0,
  applicationDeadline: "", openPositions: 1, status: "Open",
};

const JobManagement = () => {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editJob, setEditJob] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [jobsRes, compRes] = await Promise.all([
        api.get("/placement/jobs"),
        api.get("/placement/companies"),
      ]);
      setJobs(jobsRes.data.data || []);
      setCompanies(compRes.data.data || []);
    } catch { } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditJob(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEdit = (job) => {
    setEditJob(job);
    setForm({
      company: job.company?._id || "",
      title: job.title || "",
      description: job.description || "",
      location: job.location || "",
      jobType: job.jobType || "Full Time",
      package: job.package || "",
      skillsRequired: (job.skillsRequired || []).join(", "),
      eligibleBranches: (job.eligibleBranches || []).join(", "),
      minimumCGPA: job.minimumCGPA || 0,
      applicationDeadline: job.applicationDeadline ? job.applicationDeadline.slice(0, 10) : "",
      openPositions: job.openPositions || 1,
      status: job.status || "Open",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      skillsRequired: form.skillsRequired ? form.skillsRequired.split(",").map((s) => s.trim()).filter(Boolean) : [],
      eligibleBranches: form.eligibleBranches ? form.eligibleBranches.split(",").map((s) => s.trim()).filter(Boolean) : [],
      minimumCGPA: Number(form.minimumCGPA),
      openPositions: Number(form.openPositions),
    };
    try {
      if (editJob) {
        await api.put(`/placement/jobs/${editJob._id}`, payload);
        toast.success("Job updated");
      } else {
        await api.post("/placement/jobs", payload);
        toast.success("Job created");
      }
      setModalOpen(false);
      fetchData();
    } catch { }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this job?")) return;
    try {
      await api.delete(`/placement/jobs/${id}`);
      toast.success("Job deleted");
      fetchData();
    } catch { }
  };

  const statusBadge = (status) => {
    const styles = status === "Open" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700";
    return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${styles}`}>{status}</span>;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Jobs"
        subtitle="Manage job opportunities"
        actions={<Button onClick={openCreate}>+ Create Job</Button>}
      />

      {jobs.length === 0 ? (
        <EmptyState title="No jobs yet" description="Create your first job opportunity" />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Company</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Deadline</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {jobs.map((job) => (
                <tr key={job._id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{job.title}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{job.company?.name || "N/A"}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{job.jobType}</td>
                  <td className="whitespace-nowrap px-6 py-4">{statusBadge(job.status)}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                    {job.applicationDeadline ? new Date(job.applicationDeadline).toLocaleDateString() : "No deadline"}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEdit(job)}>Edit</Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(job._id)}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editJob ? "Edit Job" : "Create Job"} size="xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Job Title" required>
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
            <FormField label="Company" required>
              <select value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none">
                <option value="">Select company</option>
                {companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Job Type" required>
              <select value={form.jobType} onChange={(e) => setForm({ ...form, jobType: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none">
                <option value="Internship">Internship</option>
                <option value="Full Time">Full Time</option>
                <option value="PPO">PPO</option>
              </select>
            </FormField>
            <FormField label="Location">
              <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
          </div>
          <FormField label="Description">
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Package / CTC">
              <input type="text" value={form.package} onChange={(e) => setForm({ ...form, package: e.target.value })} placeholder="e.g. 12 LPA" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
            <FormField label="Minimum CGPA">
              <input type="number" step="0.1" min="0" max="10" value={form.minimumCGPA} onChange={(e) => setForm({ ...form, minimumCGPA: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Skills Required (comma separated)">
              <input type="text" value={form.skillsRequired} onChange={(e) => setForm({ ...form, skillsRequired: e.target.value })} placeholder="Python, Java, SQL" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
            <FormField label="Eligible Branches (comma separated)">
              <input type="text" value={form.eligibleBranches} onChange={(e) => setForm({ ...form, eligibleBranches: e.target.value })} placeholder="CSE, ECE, ME" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Application Deadline">
              <input type="date" value={form.applicationDeadline} onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
            <FormField label="Open Positions">
              <input type="number" min="1" value={form.openPositions} onChange={(e) => setForm({ ...form, openPositions: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
          </div>
          <FormField label="Status">
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none">
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editJob ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default JobManagement;
