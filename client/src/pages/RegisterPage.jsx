import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, UserPlus, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    if (form.password.length < 8) return setError("Password must contain at least 8 characters.");
    setLoading(true);
    try { await register(form.name, form.email, form.password); navigate("/onboarding"); }
    catch (err) { setError(err.response?.data?.message || "Registration failed. Please try again."); }
    finally { setLoading(false); }
  };

  return <div className="page-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "calc(100vh - 160px)" }}>
    <div className="card" style={{ maxWidth: 480, width: "100%", padding: "2.5rem 2rem", boxShadow: "var(--shadow-lg)" }}>
      <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
        <div className="brand-icon-wrapper" style={{ margin: "0 auto 1rem", width: 48, height: 48 }}><UserPlus size={22} /></div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Create Your Account</h1>
        <p style={{ color: "var(--muted-fg)", fontSize: "0.88rem", marginTop: "0.25rem" }}>Get started with your ElevateIQ career workspace.</p>
      </div>
      {error && <div className="alert alert-error"><AlertCircle size={16} /> {error}</div>}
      <form onSubmit={submit}>
        <div className="form-group"><label htmlFor="name"><User size={14} /> Full Name</label><input id="name" name="name" value={form.name} onChange={change} autoComplete="name" required maxLength={80} /></div>
        <div className="form-group"><label htmlFor="email"><Mail size={14} /> Email Address</label><input id="email" name="email" type="email" value={form.email} onChange={change} autoComplete="email" required /></div>
        <div className="form-group"><label htmlFor="password"><Lock size={14} /> Password</label><input id="password" name="password" type="password" value={form.password} onChange={change} autoComplete="new-password" minLength={8} required /></div>
        <div className="form-group"><label htmlFor="confirm"><Lock size={14} /> Confirm Password</label><input id="confirm" name="confirm" type="password" value={form.confirm} onChange={change} autoComplete="new-password" minLength={8} required /></div>
        <button type="submit" className="btn btn-primary glow-btn w-full" disabled={loading}>{loading ? "Creating Account..." : "Create Account"}</button>
      </form>
      <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.85rem", color: "var(--muted-fg)" }}>Already registered? <Link to="/login" style={{ color: "var(--primary)", fontWeight: 700 }}>Sign in</Link></p>
    </div>
  </div>;
}
