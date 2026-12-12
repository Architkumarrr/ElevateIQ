import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, FileText, Sparkles, UserRound, Brain, AlertCircle, BookOpen, Target, TrendingUp, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

const tools = [
  { label: "Resume Builder", href: "/resume", icon: FileText, tag: "Create & export", desc: "Edit your resume, preview it live, and download a PDF." },
  { label: "Skill Assessment", href: "/quiz", icon: Brain, tag: "Test your skills", desc: "Take topic based MCQs and track your scores." },
  { label: "Job Tracker", href: "/applications", icon: Briefcase, tag: "Manage pipeline", desc: "Keep applications and next steps organized." },
];

export default function DashboardPage() {
  const { user, updateUser } = useAuth();
  const [summary, setSummary] = useState(null);
  const [targetRole, setTargetRole] = useState(user?.targetRole || "");
  const [savingRole, setSavingRole] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dashboard")
      .then(({ data }) => setSummary(data))
      .catch((err) => setError(err.response?.data?.message || "Could not load your dashboard data."))
      .finally(() => setLoading(false));
  }, []);

  const saveTargetRole = async () => {
    setSavingRole(true);
    setError("");
    try {
      const { data } = await api.put("/auth/profile", { targetRole });
      updateUser(data.user);
      const refreshed = await api.get("/dashboard");
      setSummary(refreshed.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your target role.");
    } finally {
      setSavingRole(false);
    }
  };

  const stats = summary?.totals || { resumes: 0, applications: 0, assessments: 0 };
  const careerFit = summary?.careerFit?.targetRole === targetRole ? summary.careerFit : null;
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
      <section id="career-fit" className="card" style={{ marginBottom: "1.5rem", overflow: "hidden", background: "linear-gradient(120deg, var(--card-bg), var(--primary-light))", border: "1px solid var(--card-border)", scrollMarginTop: "6rem" }}>
        <div className="career-fit-overview" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.4fr) minmax(210px, .6fr)", gap: "1.25rem", alignItems: "center" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: ".55rem", marginBottom: ".35rem", color: "var(--primary)" }}><Target size={19} /><span style={{ fontSize: ".78rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: ".08em" }}>Personal career snapshot</span></div>
            <h2 style={{ fontSize: "1.45rem", fontWeight: 850, marginBottom: ".3rem" }}>Career Fit</h2>
            <p style={{ color: "var(--muted-fg)", fontSize: ".9rem", marginBottom: ".9rem" }}>Your latest assessment scores mapped to the skills your target role needs.</p>
            <p style={{ color: "var(--muted-fg)", fontSize: ".85rem", marginBottom: ".55rem" }}>{careerFit?.targetRole ? <>Current target: <strong style={{ color: "var(--foreground)" }}>{careerFit.targetRole}</strong></> : "Choose a target domain below to see your role fit."}</p>
            <a href="#career-domain" className="btn btn-outline btn-sm">{careerFit?.targetRole ? "Change target domain" : "Choose target domain"} <ArrowRight size={14} /></a>
            <p style={{ color: "var(--muted-fg)", fontSize: ".78rem", marginTop: ".55rem" }}>Rule-based result from your saved quizzes. No AI-generated score.</p>
          </div>
          <div style={{ padding: "1rem", borderRadius: "var(--radius-md)", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            {!careerFit ? <><p style={{ fontWeight: 750 }}>{targetRole ? "Save your target domain" : "Your role readiness"}</p><p style={{ color: "var(--muted-fg)", fontSize: ".84rem", marginTop: ".3rem" }}>{targetRole ? "Save your selection below to calculate your score." : "Choose a target domain below to compare your assessment history."}</p></> : <>
              <div style={{ display: "flex", justifyContent: "space-between", gap: ".6rem", alignItems: "center" }}><span style={{ color: "var(--muted-fg)", fontSize: ".83rem" }}>Readiness score</span><strong style={{ color: "var(--primary)", fontSize: "1.6rem" }}>{careerFit?.score == null ? "—" : `${careerFit.score}%`}</strong></div>
              <p style={{ fontSize: ".82rem", fontWeight: 700, marginTop: ".15rem" }}>{targetRole}</p>
              <div role="progressbar" aria-label="Career readiness score" aria-valuenow={careerFit?.score ?? 0} aria-valuemin="0" aria-valuemax="100" style={{ height: 8, borderRadius: 10, overflow: "hidden", background: "var(--muted-bg)", margin: ".6rem 0 .45rem" }}><div style={{ width: `${careerFit?.score ?? 0}%`, height: "100%", background: "linear-gradient(90deg, #6366f1, #a855f7)", transition: "width .25s ease" }} /></div>
              <p style={{ color: "var(--muted-fg)", fontSize: ".76rem" }}>{careerFit?.assessedCount || 0} of {careerFit?.totalSkills || 0} role skills assessed{careerFit?.score != null ? " · average of your latest scores" : " · take an assessment to begin"}</p>
            </>}
          </div>
        </div>
        {targetRole && <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: ".7rem", marginTop: "1rem" }}>
          <div style={{ padding: ".75rem .9rem", borderRadius: "var(--radius-sm)", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}><strong style={{ display: "block", fontSize: ".8rem", marginBottom: ".35rem" }}>Focus next</strong>{careerFit?.focusAreas?.length ? <div style={{ display: "flex", gap: ".35rem", flexWrap: "wrap" }}>{careerFit.focusAreas.slice(0, 3).map((item) => <span key={item.skill} className="growth-badge">{item.skill}{item.score === null ? " · assess" : ` · ${item.score}%`}</span>)}</div> : <span style={{ color: "var(--muted-fg)", fontSize: ".82rem" }}>Take assessments to see your next focus areas.</span>}</div>
          <div style={{ padding: ".75rem .9rem", borderRadius: "var(--radius-sm)", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}><strong style={{ display: "block", fontSize: ".8rem", marginBottom: ".35rem" }}>Strong skills</strong>{careerFit?.strengths?.length ? <div style={{ display: "flex", gap: ".35rem", flexWrap: "wrap" }}>{careerFit.strengths.map((item) => <span key={item.skill} style={{ display: "inline-flex", alignItems: "center", gap: ".2rem", color: "#10b981", fontSize: ".82rem", fontWeight: 700 }}><CheckCircle2 size={14} />{item.skill} · {item.score}%</span>)}</div> : <span style={{ color: "var(--muted-fg)", fontSize: ".82rem" }}>80%+ assessment scores appear here.</span>}<Link to="/quiz" className="btn btn-outline btn-sm" style={{ marginTop: ".55rem" }}>Assess skills <ArrowRight size={13} /></Link></div>
        </div>}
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

      <section id="career-domain" className="card" style={{ marginBottom: "2rem", padding: "1.15rem 1.2rem", scrollMarginTop: "6rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
          <div><h2 style={{ fontSize: "1.05rem", fontWeight: 750 }}>Choose Your Target Domain</h2><p style={{ color: "var(--muted-fg)", fontSize: ".83rem" }}>Career Fit will compare this role with your saved assessment scores.</p></div>
          <div style={{ display: "flex", alignItems: "end", gap: ".55rem", flexWrap: "wrap" }}>
            <label style={{ display: "grid", gap: ".3rem", minWidth: 220, color: "var(--muted-fg)", fontSize: ".8rem", fontWeight: 650 }} htmlFor="career-target-role">Target domain
              <select id="career-target-role" value={targetRole} onChange={(event) => setTargetRole(event.target.value)}>
                <option value="">Choose a domain</option><option>Frontend Developer</option><option>Backend Developer</option><option>Full-Stack Developer</option>
              </select>
            </label>
            <button type="button" className="btn btn-primary btn-sm" onClick={saveTargetRole} disabled={savingRole || !targetRole || targetRole === (summary?.careerFit?.targetRole || "")}>{savingRole ? "Saving…" : "Update Career Fit"}</button>
          </div>
        </div>
      </section>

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
