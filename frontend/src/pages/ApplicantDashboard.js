import React, { useEffect, useState } from "react";
import { getMyApplications } from "../services/api";

export default function ApplicantDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  const fetchApps = async (st = "") => {
    try {
      setLoading(true);
      const { data } = await getMyApplications(st ? { status: st } : {});
      setApplications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps("");
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-4">My Applications</h1>
      <div className="flex gap-3 mb-4">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="border rounded px-3 py-2">
          <option value="">Any status</option>
          <option value="Pending">Pending</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>
        <button onClick={() => fetchApps(status)} className="bg-brand-600 text-white rounded px-3 py-2">
          Filter
        </button>
      </div>

      <div className="bg-white border rounded-lg divide-y">
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : applications.length === 0 ? (
          <div className="p-4 text-gray-600">No applications yet.</div>
        ) : (
          applications.map((a) => (
            <div key={a._id} className="p-4 flex justify-between">
              <div>
                <div className="font-medium">{a.job?.title}</div>
                <div className="text-sm text-gray-600">{a.job?.company} • {a.job?.location}</div>
              </div>
              <div className="text-sm">{a.status}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
