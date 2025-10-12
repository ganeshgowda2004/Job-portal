import React, { useState } from "react";
import { register } from "../services/api";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("applicant");
  const [loading, setLoading] = useState(false);

  const validateInputs = () => {
    if (username.trim().length < 3) {
      toast.error("Username must be at least 3 characters");
      return false;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return false;
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Email is invalid");
      return false;
    }
    return true;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validateInputs()) return;

    setLoading(true);
    try {
      await register({ username, email, password, role });
      toast.success("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        "Registration failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-semibold mb-6 text-center">Sign Up</h1>

      <div className="flex mb-6 border-b">
        <button
          type="button"
          onClick={() => setRole("applicant")}
          className={`flex-1 py-2 text-center font-medium ${
            role === "applicant" ? "border-b-2 border-brand-600 text-brand-600" : "text-gray-500"
          }`}
        >
          Applicant
        </button>
        <button
          type="button"
          onClick={() => setRole("recruiter")}
          className={`flex-1 py-2 text-center font-medium ${
            role === "recruiter" ? "border-b-2 border-brand-600 text-brand-600" : "text-gray-500"
          }`}
        >
          Recruiter
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full border rounded-md px-3 py-2"
          />
        </div>
        <div>
          <label>Email </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-md px-3 py-2"
          />
        </div>
        <div>
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full border rounded-md px-3 py-2"
          />
        </div>
        <button
          disabled={loading}
          className="w-full bg-brand-600 text-white rounded-md py-2 disabled:opacity-50"
        >
          {loading ? "Registering..." : `Sign up as ${role}`}
        </button>
      </form>
    </div>
  );
}
