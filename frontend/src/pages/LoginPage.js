import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("applicant"); // default role

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Send role as well
      await login({ username, password, role: activeTab });

      // Navigate based on tab
      if (activeTab === "recruiter") navigate("/recruiter");
      else navigate("/applications");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-semibold mb-6 text-center">Login</h1>

      {/* Tabs */}
      <div className="flex mb-6 border-b">
        <button
          type="button"
          onClick={() => setActiveTab("applicant")}
          className={`flex-1 py-2 text-center font-medium ${
            activeTab === "applicant"
              ? "border-b-2 border-brand-600 text-brand-600"
              : "text-gray-500"
          }`}
        >
          Applicant
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("recruiter")}
          className={`flex-1 py-2 text-center font-medium ${
            activeTab === "recruiter"
              ? "border-b-2 border-brand-600 text-brand-600"
              : "text-gray-500"
          }`}
        >
          Recruiter
        </button>
      </div>

      {/* Login Form */}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border rounded-md px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-md px-3 py-2"
            required
          />
        </div>
        <button
          disabled={loading}
          className="w-full bg-brand-600 text-white rounded-md py-2 disabled:opacity-50"
        >
          {loading ? "Logging in..." : `Login as ${activeTab}`}
        </button>
      </form>

      <p className="text-sm text-gray-600 mt-4 text-center">
        No account?{" "}
        <Link to="/signup" className="text-brand-700">
          Sign up
        </Link>
      </p>
    </div>
  );
}
