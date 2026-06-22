import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import FormField from "../../components/ui/FormField";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import toast from "react-hot-toast";

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyModal, setApplyModal] = useState(false);
  const [applyForm, setApplyForm] = useState({ coverLetter: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.data);
      } catch {
        toast.error("Job not found");
        navigate("/jobs");
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, navigate]);

  const handleApply = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/jobs/${id}/apply`, applyForm);
      toast.success("Application submitted!");
      setApplyModal(false);
      const { data } = await api.get(`/jobs/${id}`);
      setJob(data.data);
    } catch { } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!job) return null;

  const company = job.company || {};

  return (
    <div className="space-y-6">
      <PageHeader
        title={job.title}
        subtitle={`${company.name || "Unknown Company"}${job.location ? ` - ${job.location}` : ""}`}
        actions={
          <Button variant="ghost" onClick={() => navigate("/jobs")}>Back to Jobs</Button>
        }
      />

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`rounded-full px-3 py-1 text-sm font-medium ${job.status === "Open" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
            {job.status}
          </span>
          {job.jobType && <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">{job.jobType}</span>}
          {job.package && <span className="rounded-full bg-purple-100 px-3 py-1 text-sm font-medium text-purple-700">{job.package}</span>}
          {job.hasApplied && <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-600">Already Applied</span>}
        </div>

        {job.description && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 mb-6">
          <div>
            <h4 className="text-sm font-medium text-gray-500">Company</h4>
            <p className="text-gray-900">{company.name}</p>
            {company.industry && <p className="text-sm text-gray-500">{company.industry}</p>}
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500">Location</h4>
            <p className="text-gray-900">{job.location || company.location || "N/A"}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500">Minimum CGPA</h4>
            <p className="text-gray-900">{job.minimumCGPA}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500">Open Positions</h4>
            <p className="text-gray-900">{job.openPositions}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500">Application Deadline</h4>
            <p className="text-gray-900">{job.applicationDeadline ? new Date(job.applicationDeadline).toLocaleDateString() : "No deadline"}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500">Posted Date</h4>
            <p className="text-gray-900">{new Date(job.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {job.skillsRequired?.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-500 mb-2">Skills Required</h4>
            <div className="flex flex-wrap gap-2">
              {job.skillsRequired.map((s) => (
                <span key={s} className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-600">{s}</span>
              ))}
            </div>
          </div>
        )}

        {job.eligibleBranches?.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-500 mb-2">Eligible Branches</h4>
            <div className="flex flex-wrap gap-2">
              {job.eligibleBranches.map((b) => (
                <span key={b} className="rounded-full bg-green-50 px-3 py-1 text-sm text-green-600">{b}</span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 border-t pt-6">
          {job.hasApplied ? (
            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <p className="text-sm font-medium text-gray-600">You have already applied for this position</p>
              <Button variant="outline" className="mt-2" onClick={() => navigate("/my-applications")}>
                View My Applications
              </Button>
            </div>
          ) : job.isEligible && job.status === "Open" ? (
            <Button onClick={() => setApplyModal(true)} size="lg">Apply Now</Button>
          ) : (
            <div className="rounded-lg bg-red-50 p-4 text-center">
              <p className="text-sm font-medium text-red-600">
                {job.status !== "Open" ? "This job is closed" : "You are not eligible for this position"}
              </p>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={applyModal} onClose={() => setApplyModal(false)} title="Apply for Job">
        <form onSubmit={handleApply} className="space-y-4">
          <div className="rounded-lg bg-gray-50 p-3 text-sm">
            <p><strong>{job.title}</strong> at {company.name}</p>
          </div>
          <FormField label="Cover Letter (optional)">
            <textarea value={applyForm.coverLetter} onChange={(e) => setApplyForm({ ...applyForm, coverLetter: e.target.value })} rows={4} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" placeholder="Why are you a good fit for this role?" />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setApplyModal(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Submit Application</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default JobDetails;
