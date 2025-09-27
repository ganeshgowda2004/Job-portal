import React, { useEffect, useState } from "react";
import {
  createJob,
  getJobs,
  getRecruiterJobApplications,
  updateApplicationStatus,
} from "../services/api";
import toast from "react-hot-toast";

export default function RecruiterDashboard() {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("Full-time");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("jobs");
  const [selectedJob, setSelectedJob] = useState(""); // for filtering applications

  // ✅ Fetch recruiter jobs
  const fetchJobs = async () => {
    const { data } = await getJobs();
    setJobs(data);
  };

  // ✅ Fetch applications for a specific job
  const fetchApplications = async (jobId) => {
    if (!jobId) {
      setApplications([]);
      return;
    }
    setAppsLoading(true);
    const { data } = await getRecruiterJobApplications(jobId);
    setApplications(data);
    setAppsLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // ✅ Post new job
  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createJob({ title, company, location, description, jobType });
      toast.success("Job posted");
      setTitle("");
      setCompany("");
      setLocation("");
      setDescription("");
      setJobType("Full-time");
      fetchJobs();
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ Update application status
  const handleStatusChange = async (applicationId, status) => {
    await updateApplicationStatus(applicationId, { status });
    toast.success("Status updated");
    fetchApplications(selectedJob);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Recruiter Dashboard</h1>

      {/* Tabs */}
      <div className="flex border-b mb-6">
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "jobs"
              ? "border-b-2 border-brand-600 text-brand-600"
              : "text-gray-500"
          }`}
          onClick={() => setActiveTab("jobs")}
        >
          Jobs
        </button>
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "applications"
              ? "border-b-2 border-brand-600 text-brand-600"
              : "text-gray-500"
          }`}
          onClick={() => setActiveTab("applications")}
        >
          Applications
        </button>
      </div>

      {/* Jobs Tab */}
      {activeTab === "jobs" && (
        <div className="space-y-8">
          {/* Job Posting Form */}
          <form
            onSubmit={onSubmit}
            className="bg-white border rounded-lg p-4 space-y-3"
          >
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm mb-1">Job title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full border rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Company</label>
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  required
                  className="w-full border rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Location</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  className="w-full border rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Job type</label>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="w-full border rounded-md px-3 py-2"
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Internship</option>
                  <option>Temporary</option>
                  <option>Freelance</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="w-full border rounded-md px-3 py-2 h-28"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                disabled={submitting}
                className="bg-brand-600 text-white rounded-md px-4 py-2 disabled:opacity-50"
              >
                {submitting ? "Posting..." : "Post job"}
              </button>
            </div>
          </form>

          {/* Posted Jobs */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Your Jobs</h2>
            <div className="divide-y bg-white border rounded-lg">
              {jobs.length === 0 && (
                <div className="p-3 text-gray-500">No jobs yet.</div>
              )}
              {jobs.map((j) => (
                <div
                  key={j._id}
                  className="p-3 flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium">{j.title}</div>
                    <div className="text-sm text-gray-600">
                      {j.company} • {j.location}{" "}
                      {j.jobType ? `• ${j.jobType}` : ""}
                    </div>
                  </div>
                  {/* Applicant Count Badge */}
                  <div className="flex items-center gap-2">
                    <span className="bg-brand-600 text-white text-xs px-2 py-1 rounded-full">
                      {j.applicantCount || 0}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(j.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Applications Tab */}
      {activeTab === "applications" && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <label className="text-sm">Filter by Job:</label>
            <select
              value={selectedJob}
              onChange={(e) => {
                setSelectedJob(e.target.value);
                fetchApplications(e.target.value);
              }}
              className="border rounded px-2 py-1"
            >
              <option value="">-- Select Job --</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title} ({j.company})
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border rounded-lg divide-y">
            {appsLoading ? (
              <div className="p-3">Loading...</div>
            ) : applications.length === 0 ? (
              <div className="p-3 text-gray-600">No applications found.</div>
            ) : (
              applications.map((a) => (
                <div
                  key={a._id}
                  className="p-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm text-gray-600">
                      {a.applicant?.username} • {a.applicant?.email}
                    </div>
                    <div className="font-medium">{a.job?.title}</div>
                    {a.resumeUrl && (
                      <a
                        className="text-xs text-brand-700"
                        href={a.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View Resume
                      </a>
                    )}
                    {a.coverLetter && (
                      <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {a.coverLetter}
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs text-gray-500">
                      {new Date(a.appliedAt).toLocaleString()}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <select
                        value={a.status}
                        onChange={(e) =>
                          handleStatusChange(a._id, e.target.value)
                        }
                        className="border rounded px-2 py-1 text-sm"
                      >
                        <option>Pending</option>
                        <option>Reviewed</option>
                        <option>Accepted</option>
                        <option>Rejected</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
