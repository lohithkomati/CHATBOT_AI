import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", form);

      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("user_id", res.data.user_id);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("name", res.data.name);

      if (res.data.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/workspace");
      }
    } catch (err){
          console.log("LOGIN ERROR:", err);
          console.log("LOGIN RESPONSE:", err.response);
          alert(err.response?.data?.detail ||err.response?.data ||err.message ||"Login failed");}
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-8 shadow-2xl">
        <h1 className="mb-2 text-3xl font-bold text-white">DocuMind AI</h1>
        <p className="mb-6 text-slate-400">Login to your workspace</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="email"
            type="email"
            placeholder="Email"
            onChange={handleChange}
            className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            onChange={handleChange}
            className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none"
          />
          <button className="w-full rounded-2xl bg-blue-600 px-4 py-3 font-semibold hover:bg-blue-500">
            Login
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-400">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="text-blue-400">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}