import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import { Sparkles, AlertCircle, CheckCircle, MapPin, GraduationCap, Building2, User, Mail } from "lucide-react";
import { INDIAN_STATES, TOP_COLLEGES, EDUCATION_LEVELS } from "../data/indianStates";

const INDUSTRIES = [
  "tech-software-development", "tech-data-science", "tech-devops",
  "finance-banking", "finance-investment", "healthcare-clinical",
  "marketing-digital", "education-teaching", "design-ux-ui",
  "management-consulting", "retail-ecommerce", "legal-law",
];

export default function OnboardingPage() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [isCustomCollege, setIsCustomCollege] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    industry: user?.industry || "tech-software-development",
    experience: user?.experience ?? "0",
    bio: user?.bio || "",
    skills: user?.skills?.join(", ") || "",
    state: user?.state || "Uttar Pradesh",
    college: user?.college || TOP_COLLEGES[0],
    education: user?.education || EDUCATION_LEVELS[0],
  });
  const [customCollegeName, setCustomCollegeName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCollegeSelect = (val) => {
    if (val.startsWith("Other College")) {
      setIsCustomCollege(true);
      setForm({ ...form, college: customCollegeName || "Other Institute" });
    } else {
      setIsCustomCollege(false);
      setForm({ ...form, college: val });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const finalCollege = isCustomCollege ? (customCollegeName.trim() || "Independent Institute") : form.college;
    if (!form.industry) { setError("Please select an industry / specialization."); return; }
    if (!form.state) { setError("Please select your State or Territory."); return; }
    setLoading(true);
    try {
      const { data } = await api.put("/auth/profile", {
        name: form.name,
        email: form.email,
        industry: form.industry,
        careerInterests: [form.industry],
        experience: Number(form.experience),
        bio: form.bio,
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        state: form.state,
        college: finalCollege,
        education: form.education,
      });
      updateUser(data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "calc(100vh - 160px)", padding: "2rem 1rem" }}>
      <div className="card card-neon-violet" style={{ maxWidth: 640, width: "100%", padding: "2.5rem 2rem", boxShadow: "var(--shadow-lg)" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div className="brand-icon-wrapper" style={{ margin: "0 auto 1rem", width: 48, height: 48 }}>
            <Sparkles size={24} className="brand-sparkle" />
          </div>
          <div className="hero-pill-badge" style={{ marginBottom: "0.75rem", display: "inline-flex" }}>
            <span>Campus & Career Profile Setup</span>
          </div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, letterSpacing: "-0.03em" }}>{user?.college ? "Manage Your Profile" : "Complete Your Profile"}</h1>
          <p style={{ color: "var(--muted-fg)", fontSize: "0.88rem", marginTop: "0.3rem" }}>
            Keep your personal, education and career information up to date in one place.
          </p>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: "1.25rem" }}><AlertCircle size={16} /> {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label><User size={15} /> Full Name *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={80} />
          </div>
          <div className="form-group">
            <label><Mail size={15} /> Email Address *</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          {/* State / Region Selector */}
          <div className="form-group">
            <label><MapPin size={15} style={{ color: "#ef4444" }} /> State / Union Territory *</label>
            <select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required>
              <option value="">Select State or Region</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* College / Institute Dropdown */}
          <div className="form-group">
            <label><Building2 size={15} style={{ color: "#818cf8" }} /> College / Institute Name *</label>
            <select
              value={isCustomCollege ? "Other College / University (Specify in Bio)" : form.college}
              onChange={(e) => handleCollegeSelect(e.target.value)}
              required
            >
              <optgroup label="Ghaziabad, Noida & Delhi NCR / UP">
                {TOP_COLLEGES.slice(0, 22).map((col) => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </optgroup>
              <optgroup label="Top Engineering & Tech Colleges Across States">
                {TOP_COLLEGES.slice(22).map((col) => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </optgroup>
            </select>
          </div>

          {isCustomCollege && (
            <div className="form-group">
              <label>Enter Your College Name</label>
              <input
                type="text"
                placeholder="Type your college or university name..."
                value={customCollegeName}
                onChange={(e) => setCustomCollegeName(e.target.value)}
                required
              />
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "1rem" }}>
            {/* Degree / Stream */}
            <div className="form-group">
              <label><GraduationCap size={15} style={{ color: "#22d3ee" }} /> Degree / Qualification</label>
              <select value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })}>
                {EDUCATION_LEVELS.map((ed) => (
                  <option key={ed} value={ed}>{ed}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Years of Exp (0 = Fresher)</label>
              <input type="number" min="0" max="40" placeholder="0 for Freshers"
                value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
            </div>
          </div>

          <div className="form-group">
            <label>Target Domain / Specialization *</label>
            <select value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} required>
              <option value="">Select Domain</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>{ind.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Key Skills & Tech Stack (comma-separated)</label>
            <input type="text" placeholder="Java, Python, C++, React, DSA, SQL, Spring Boot..."
              value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
          </div>

          <div className="form-group">
            <label>Professional Bio / Campus Goals</label>
            <textarea rows={3} placeholder="Aspiring Software Engineer targeting SDE-1 / Graduate Trainee roles in product and service companies..."
              value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>

          <button type="submit" className="btn btn-primary glow-btn w-full" style={{ padding: "0.85rem", marginTop: "1rem" }} disabled={loading}>
            {loading ? "Saving Profile..." : <><CheckCircle size={16} /> Save Profile</>}
          </button>
        </form>
      </div>
    </div>
  );
}
