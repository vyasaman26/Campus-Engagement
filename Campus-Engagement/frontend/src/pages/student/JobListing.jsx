import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";
import SearchBar from "../../components/ui/SearchBar";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";

const JobListing = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const { data } = await api.get("/jobs");
        setJobs(data.data || []);
      } catch { } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const filtered = jobs.filter((job) =>
    !search || job.title?.toLowerCase().includes(search.toLowerCase()) ||
    job.company?.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Job Openings" subtitle="Browse and apply to job opportunities" />

      <SearchBar value={search} onChange={setSearch} placeholder="Search by title or company..." />

      {filtered.length === 0 ? (
        <EmptyState title="No jobs found" description={search ? "Try a different search" : "No job openings available right now"} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((job) => (
            <Link key={job._id} to={`/jobs/${job._id}`} className="block rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                  <p className="text-sm text-gray-600">{job.company?.name}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${job.status === "Open" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {job.status}
                  </span>
                  {job.hasApplied && (
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                      Applied
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-500">
                {job.jobType && <span className="rounded bg-gray-100 px-2 py-1">{job.jobType}</span>}
                {job.location && <span className="rounded bg-gray-100 px-2 py-1">{job.location}</span>}
                {job.package && <span className="rounded bg-gray-100 px-2 py-1">{job.package}</span>}
              </div>
              <p className="mt-2 text-sm text-gray-600 line-clamp-2">{job.description}</p>
              {job.skillsRequired?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {job.skillsRequired.slice(0, 4).map((s) => (
                    <span key={s} className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-600">{s}</span>
                  ))}
                  {job.skillsRequired.length > 4 && (
                    <span className="text-xs text-gray-400">+{job.skillsRequired.length - 4} more</span>
                  )}
                </div>
              )}
              <div className="mt-3 flex items-center justify-between">
                {job.isEligible && !job.hasApplied ? (
                  <span className="text-sm font-medium text-blue-600">Eligible to Apply</span>
                ) : job.hasApplied ? (
                  <span className="text-sm text-gray-500">Already Applied</span>
                ) : (
                  <span className="text-sm text-red-500">Not Eligible</span>
                )}
                <span className="text-xs text-gray-400">{job.applicationDeadline ? `Due: ${new Date(job.applicationDeadline).toLocaleDateString()}` : ""}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobListing;
