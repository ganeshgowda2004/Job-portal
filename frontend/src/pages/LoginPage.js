import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { useAuth } from "../hooks/useAuth"; // ✅ Import Auth context

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth(); // ✅ Get login() from context
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post("/api/users/login", { email, password });
      console.log("Login response:", data);

      // ✅ Update Auth Context + localStorage together
      login(data.token, data.role);

      toast.success("Login successful!");

      if (data.role === "recruiter") navigate("/recruiter");
      else if (data.role === "applicant") navigate("/applications");
      else navigate("/");
    } catch (err) {
      console.error("Login failed:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-semibold mb-6 text-center">Login</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label>Email</label>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border rounded-md px-3 py-2"
          />
        </div>
        <div>
          <label>Password</label>
          <input
            type="password"
            autoComplete="current-password"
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
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
