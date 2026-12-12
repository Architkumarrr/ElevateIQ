import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault(); setError(""); setLoading(true);
    try { const user = await login(form.email, form.password); navigate(user.college && user.education ? "/dashboard" : "/onboarding"); }
    catch (err) { setError(err.response?.data?.message || "Login failed. Please check your credentials."); }
    finally { setLoading(false); }
  };

  return <div className="page-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "calc(100vh - 160px)" }}>
    <div className="card" style={{ maxWidth: 460, width: "100%", padding: "2.5rem 2rem", boxShadow: "var(--shadow-lg)" }}>
      <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
        <div className="brand-icon-wrapper" style={{ margin: "0 auto 1rem", width: 48, height: 48 }}><LogIn size={22} /></div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Welcome Back</h1>
        <p style={{ color: "var(--muted-fg)", fontSize: "0.88rem", marginTop: "0.25rem" }}>Sign in to open your ElevateIQ workspace.</p>
      </div>
      {error && <div className="alert alert-error"><AlertCircle size={16} /> {error}</div>}
      <form onSubmit={submit}>
        <div className="form-group"><label htmlFor="email"><Mail size={14} /> Email Address</label><input id="email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
        <div className="form-group"><label htmlFor="password"><Lock size={14} /> Password</label><input id="password" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
        <button type="submit" className="btn btn-primary w-full" style={{ marginTop: "0.75rem" }} disabled={loading}>{loading ? "Signing In..." : "Sign In to Account"}</button>
      </form>
      <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.85rem", color: "var(--muted-fg)" }}>Don't have an account? <Link to="/register" style={{ color: "var(--primary)", fontWeight: 700 }}>Create one</Link></p>
    </div>
  </div>;
}
