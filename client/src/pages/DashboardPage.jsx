import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, FileText, Sparkles, UserRound, Brain, AlertCircle, BookOpen, Target, TrendingUp } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

const tools = [
  { label: "Resume Builder", href: "/resume", icon: FileText, tag: "Create & export", desc: "Edit your resume, preview it live, and download a PDF." },
  { label: "Skill Assessment", href: "/quiz", icon: Brain, tag: "Test your skills", desc: "Take topic based MCQs and track your scores." },
  { label: "Job Tracker", href: "/applications", icon: Briefcase, tag: "Manage pipeline", desc: "Keep applications and next steps organized." },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dashboard")
      .then(({ data }) => setSummary(data))
      .catch((err) => setError(err.response?.data?.message || "Could not load your dashboard data."))
      .finally(() => setLoading(false));
  }, []);

  const stats = summary?.totals || { resumes: 0, applications: 0, assessments: 0 };
  const careerFit = summary?.careerFit;
  const metrics = [
    { label: "Resumes", value: stats.resumes, icon: FileText, color: "#6366f1", href: "/resume" },
    { label: "Applications", value: stats.applications, icon: Briefcase, color: "#10b981", href: "/applications" },
    { label: "Assessments", value: stats.assessments, icon: Brain, color: "#a855f7", href: "/quiz" },
    { label: "Profile Complete", value: `${summary?.profileCompletion ?? 0}%`, icon: UserRound, color: "#f59e0b", href: "/profile" },
  ];

  return <div className="page-container">
    <div className="page-header" style={{ alignItems: "center" }}>
      <div>
        <div className="hero-pill-badge" style={{ marginBottom: "0.5rem" }}><Sparkles size={13} className="brand-sparkle" /><span>Your career workspace</span></div>
        <h1 className="page-title">Welcome, {user?.name?.split(" ")[0] || "there"}!</h1>
        <p className="page-subtitle">Your career activity and next steps, together in one place.</p>
      </div>
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <Link to="/profile" className="btn btn-outline btn-sm"><UserRound size={14} /> Edit Profile</Link>
        <Link to="/resume" className="btn btn-primary btn-sm glow-btn"><FileText size={14} /> Open Resume Builder</Link>
      </div>
    </div>

    {error && <div className="alert alert-error"><AlertCircle size={16} />{error}</div>}
    {loading ? <div className="card" style={{ textAlign: "center", color: "var(--muted-fg)" }}>Loading your MongoDB activity…</div> : !error && <>
      <section className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1.2rem", flexWrap: "wrap", marginBottom: "1.5rem", background: "linear-gradient(120deg, var(--card-bg), var(--primary-light))", border: "1px solid var(--card-border)" }}>
        <div style={{ flex: "1 1 280px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: ".5rem", color: "var(--primary)", marginBottom: ".3rem" }}><Target size={18} /><span style={{ fontSize: ".76rem", fontWeight: 800, letterSpacing: ".07em", textTransform: "uppercase" }}>Career direction</span></div>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 800 }}>{careerFit?.targetRole || "Set a target role"}</h2>
          <p style={{ color: "var(--muted-fg)", fontSize: ".86rem", marginTop: ".25rem" }}>{careerFit?.targetRole ? `${careerFit.assessedCount} of ${careerFit.totalSkills} role skills assessed from your latest quizzes.` : "Choose a role to compare your quiz scores with its skill requirements."}</p>
        </div>
        <div style={{ minWidth: 140, textAlign: "center" }}><strong style={{ display: "block", color: "var(--primary)", fontSize: "1.7rem" }}>{careerFit?.score == null ? "—" : `${careerFit.score}%`}</strong><span style={{ color: "var(--muted-fg)", fontSize: ".78rem" }}>Career Fit score</span></div>
        <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}><Link to="/career-fit" className="btn btn-primary btn-sm">Open Career Fit <ArrowRight size={14} /></Link><Link to="/quiz" className="btn btn-outline btn-sm">Take assessment</Link></div>
      </section>

      <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", marginBottom: "2rem" }}>
        {metrics.map(({ label, value, icon: Icon, color, href }) => <Link key={label} to={href} className="card hover-scale" style={{ borderLeft: `4px solid ${color}`, textDecoration: "none" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontSize: "2rem", fontWeight: 800, color: "var(--foreground)" }}>{value}</span><div className="brand-icon-wrapper" style={{ width: 36, height: 36, color }}><Icon size={18} /></div></div>
          <p style={{ fontSize: "0.85rem", color: "var(--muted-fg)", fontWeight: 600, marginTop: "0.3rem" }}>{label}</p>
        </Link>)}
      </div>

      <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", marginBottom: "2rem" }}>
        <div className="card">
          <h2 style={{ fontSize: "1.05rem", fontWeight: 750, marginBottom: "1rem" }}>Application Status</h2>
          {Object.keys(summary?.applicationsByStatus || {}).length ? Object.entries(summary.applicationsByStatus).map(([status, count]) => <div key={status} style={{ display: "flex", justifyContent: "space-between", padding: "0.45rem 0", borderBottom: "1px solid var(--card-border)" }}><span>{status.replaceAll("_", " ")}</span><strong>{count}</strong></div>) : <p style={{ color: "var(--muted-fg)", fontSize: "0.88rem" }}>No applications tracked yet.</p>}
        </div>
        <div className="card">
          <h2 style={{ fontSize: "1.05rem", fontWeight: 750, marginBottom: "1rem" }}>Latest Assessment</h2>
          {summary?.latestAssessment ? <><p style={{ fontSize: "1.25rem", fontWeight: 800 }}>{summary.latestAssessment.score}%</p><p style={{ color: "var(--muted-fg)", fontSize: "0.88rem" }}>{summary.latestAssessment.category} · {new Date(summary.latestAssessment.date).toLocaleDateString()}</p></> : <p style={{ color: "var(--muted-fg)", fontSize: "0.88rem" }}>Complete a skill assessment to see your latest score.</p>}
          <Link to="/quiz" className="btn btn-outline btn-sm" style={{ marginTop: "0.9rem" }}>Take Assessment <ArrowRight size={14} /></Link>
        </div>
      </div>

      <h2 style={{ fontSize: "1.3rem", fontWeight: 800, marginBottom: "1rem" }}>Career Tools</h2>
      <div className="cards-grid cards-grid-3" style={{ marginBottom: "2rem" }}>
        {tools.map(({ label, href, icon: Icon, tag, desc }) => <Link key={href} to={href} className="card hover-scale" style={{ textDecoration: "none" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}><div className="brand-icon-wrapper" style={{ width: 44, height: 44 }}><Icon size={22} /></div><span className="growth-badge">{tag}</span></div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--foreground)" }}>{label}</h3><p style={{ color: "var(--muted-fg)", fontSize: "0.88rem", marginTop: "0.4rem" }}>{desc}</p>
        </Link>)}
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.05rem", fontWeight: 750, marginBottom: ".8rem" }}>Recent Activity</h2>
        {summary?.recentActivities?.length ? <div style={{ display: "grid", gap: ".65rem" }}>{summary.recentActivities.map((activity, index) => <div key={`${activity.type}-${index}`} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", borderBottom: "1px solid var(--card-border)", paddingBottom: ".55rem" }}><span>{activity.label}</span><span style={{ color: "var(--muted-fg)", fontSize: ".85rem", textAlign: "right" }}>{activity.detail} · {new Date(activity.date).toLocaleDateString()}</span></div>)}</div> : <p style={{ color: "var(--muted-fg)", fontSize: ".88rem" }}>Activity will appear here as you use ElevateIQ.</p>}
      </div>

      <section className="card" style={{ marginBottom: "2rem", padding: "1rem 1.2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: ".8rem", alignItems: "center", flexWrap: "wrap", marginBottom: ".65rem" }}>
          <div><h2 style={{ fontSize: "1rem", fontWeight: 750 }}>Learning Progress</h2><p style={{ color: "var(--muted-fg)", fontSize: ".8rem" }}>Quick view · saved to your account</p></div>
          <strong style={{ color: "var(--primary)", fontSize: "1.2rem" }}>{summary.learningProgress?.overallPercentage ?? 0}%</strong>
        </div>
        <div role="progressbar" aria-label="Overall learning completion" aria-valuenow={summary.learningProgress?.overallPercentage ?? 0} aria-valuemin="0" aria-valuemax="100" style={{ height: 7, borderRadius: 10, overflow: "hidden", background: "var(--muted-bg)", marginBottom: ".65rem" }}><div style={{ width: `${summary.learningProgress?.overallPercentage ?? 0}%`, height: "100%", background: "linear-gradient(90deg, #6366f1, #a855f7)" }} /></div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: ".5rem", flexWrap: "wrap", color: "var(--muted-fg)", fontSize: ".78rem", marginBottom: ".65rem" }}>{(summary.learningProgress?.technologies || []).map(({ technology, status }) => <span key={technology}><strong style={{ color: "var(--foreground)" }}>{technology}</strong>: {status}</span>)}</div>
        <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}><Link to="/learning-progress" className="btn btn-outline btn-sm"><TrendingUp size={14} /> Update progress</Link><Link to="/learning-resources" className="btn btn-outline btn-sm"><BookOpen size={14} /> Resources</Link></div>
      </section>
    </>}
  </div>;
}
