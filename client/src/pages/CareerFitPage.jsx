import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, BadgeCheck, BriefcaseBusiness, CheckCircle2, CircleHelp, Gauge, Target, TrendingDown } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

const roles = ["Frontend Developer", "Backend Developer", "Full-Stack Developer"];

export default function CareerFitPage() {
  const { updateUser } = useAuth();
  const [summary, setSummary] = useState(null);
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/dashboard").then(({ data }) => {
      if (!active) return;
      setSummary(data);
      setTargetRole(data.careerFit?.targetRole || "");
    }).catch((err) => {
      if (active) setError(err.response?.data?.message || "Could not load your career fit analysis.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const saveRole = async () => {
    if (!roles.includes(targetRole)) { setError("Choose one of the available target roles."); return; }
    setSaving(true); setError(""); setMessage("");
    try {
      const { data } = await api.put("/auth/profile", { targetRole });
      updateUser(data.user);
      const refreshed = await api.get("/dashboard");
      setSummary(refreshed.data);
      setMessage("Your role analysis has been updated from your latest quiz results.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update your target role.");
    } finally { setSaving(false); }
  };

  const fit = summary?.careerFit?.targetRole === targetRole ? summary.careerFit : null;
  const strongCount = fit?.skills?.filter((skill) => skill.status === "Strong").length || 0;
  const focusSkills = fit?.skills?.filter((skill) => skill.status === "Needs practice" || skill.status === "Not assessed") || [];
  const ringStyle = { background: `conic-gradient(var(--primary) ${(fit?.score ?? 0) * 3.6}deg, var(--muted-bg) 0deg)` };

  return <div className="page-container">
    <div className="page-header" style={{ alignItems: "center" }}>
      <div><div className="hero-pill-badge" style={{ marginBottom: ".5rem" }}><BriefcaseBusiness size={13} /><span>Role-based skill analysis</span></div><h1 className="page-title">Career Fit</h1><p className="page-subtitle">See how your latest assessment results line up with your chosen development role.</p></div>
      <Link to="/dashboard" className="btn btn-outline btn-sm">Back to Dashboard</Link>
    </div>

    {error && <div className="alert alert-error" style={{ marginBottom: "1rem" }}><AlertCircle size={16} />{error}</div>}
    {message && <div className="alert" style={{ marginBottom: "1rem", background: "var(--primary-light)", color: "var(--foreground)" }}><CheckCircle2 size={16} />{message}</div>}
    {loading ? <div className="card" style={{ color: "var(--muted-fg)" }}>Loading your saved assessment analysis…</div> : !error && <>
      <section className="card" style={{ marginBottom: "1.2rem", background: "linear-gradient(120deg, var(--card-bg), var(--primary-light))", border: "1px solid var(--card-border)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1.3rem", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 300px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: ".5rem", color: "var(--primary)", marginBottom: ".35rem" }}><Target size={18} /><strong style={{ fontSize: ".82rem" }}>Choose your target role</strong></div>
            <p style={{ color: "var(--muted-fg)", fontSize: ".88rem", marginBottom: ".8rem" }}>Your selected role is saved to your profile. The analysis uses your latest saved score for each required skill.</p>
            <div style={{ display: "flex", alignItems: "end", gap: ".6rem", flexWrap: "wrap" }}>
              <label htmlFor="career-role" style={{ display: "grid", gap: ".3rem", minWidth: 230, color: "var(--muted-fg)", fontSize: ".82rem", fontWeight: 650 }}>Target domain
                <select id="career-role" value={targetRole} onChange={(event) => setTargetRole(event.target.value)}><option value="">Select a career role</option>{roles.map((role) => <option key={role}>{role}</option>)}</select>
              </label>
              <button className="btn btn-primary btn-sm" type="button" disabled={saving || !targetRole || targetRole === summary?.careerFit?.targetRole} onClick={saveRole}>{saving ? "Updating…" : "Update Analysis"}</button>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", minWidth: 250 }}>
            <div aria-label={fit?.score == null ? "No readiness score yet" : `Readiness score ${fit.score}%`} style={{ ...ringStyle, width: 92, height: 92, borderRadius: "50%", display: "grid", placeItems: "center", flex: "0 0 auto" }}><div style={{ width: 74, height: 74, borderRadius: "50%", background: "var(--card-bg)", display: "grid", placeContent: "center", textAlign: "center" }}><strong style={{ color: "var(--primary)", fontSize: "1.25rem", lineHeight: 1.1 }}>{fit?.score == null ? "—" : `${fit.score}%`}</strong><span style={{ color: "var(--muted-fg)", fontSize: ".62rem" }}>readiness</span></div></div>
            <div><h2 style={{ fontSize: "1rem", fontWeight: 800 }}>{fit?.targetRole || "Your analysis starts here"}</h2><p style={{ color: "var(--muted-fg)", fontSize: ".8rem", marginTop: ".3rem" }}>{fit?.score == null ? "Take a quiz to create your first score." : `Based on ${fit.assessedCount} of ${fit.totalSkills} required skill assessments.`}</p></div>
          </div>
        </div>
      </section>

      {fit?.targetRole ? <>
        <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", marginBottom: "1.2rem" }}>
          <article className="card"><span style={{ color: "var(--muted-fg)", fontSize: ".8rem" }}>Assessment coverage</span><strong style={{ display: "block", fontSize: "1.55rem", marginTop: ".2rem" }}>{fit.assessedCount}/{fit.totalSkills}</strong><span style={{ color: "var(--muted-fg)", fontSize: ".76rem" }}>role skills assessed</span></article>
          <article className="card"><span style={{ color: "var(--muted-fg)", fontSize: ".8rem" }}>Strong skills</span><strong style={{ display: "block", fontSize: "1.55rem", marginTop: ".2rem", color: "#10b981" }}>{strongCount}</strong><span style={{ color: "var(--muted-fg)", fontSize: ".76rem" }}>latest score 80% or higher</span></article>
          <article className="card"><span style={{ color: "var(--muted-fg)", fontSize: ".8rem" }}>Focus skills</span><strong style={{ display: "block", fontSize: "1.55rem", marginTop: ".2rem", color: "var(--primary)" }}>{focusSkills.length}</strong><span style={{ color: "var(--muted-fg)", fontSize: ".76rem" }}>below 70% or not assessed</span></article>
        </div>

        <section className="card" style={{ marginBottom: "1.2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: ".7rem", flexWrap: "wrap", marginBottom: ".75rem" }}><div><h2 style={{ fontSize: "1.08rem", fontWeight: 800 }}>Role Skill Breakdown</h2><p style={{ color: "var(--muted-fg)", fontSize: ".8rem" }}>Each skill uses its latest saved assessment percentage.</p></div><span className="growth-badge">{fit.coveragePercentage}% coverage</span></div>
          <div style={{ display: "grid", gap: ".7rem" }}>{fit.skills.map(({ skill, score, status }) => {
            const tone = status === "Strong" ? "#10b981" : status === "Needs practice" ? "#f59e0b" : "var(--primary)";
            return <div key={skill} className="career-skill-row" style={{ display: "grid", gridTemplateColumns: "minmax(120px, .8fr) minmax(100px, 1.5fr) minmax(110px, .6fr)", alignItems: "center", gap: ".8rem", borderTop: "1px solid var(--card-border)", paddingTop: ".65rem" }}>
              <strong style={{ fontSize: ".86rem" }}>{skill}</strong>
              <div role="progressbar" aria-label={`${skill} score`} aria-valuenow={score ?? 0} aria-valuemin="0" aria-valuemax="100" style={{ height: 8, borderRadius: 9, background: "var(--muted-bg)", overflow: "hidden" }}><div style={{ width: `${score ?? 0}%`, height: "100%", background: tone }} /></div>
              <span style={{ color: tone, fontSize: ".8rem", textAlign: "right", fontWeight: 700 }}>{score === null ? "Not assessed" : `${score}% · ${status}`}</span>
            </div>;
          })}</div>
          <p style={{ color: "var(--muted-fg)", fontSize: ".76rem", marginTop: ".8rem" }}><CircleHelp size={14} style={{ verticalAlign: "middle", marginRight: ".25rem" }} />The readiness score averages assessed skills only. Coverage tells you how much of the role has been tested.</p>
        </section>

        <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", marginBottom: "1rem" }}>
          <section className="card"><h2 style={{ display: "flex", alignItems: "center", gap: ".45rem", fontSize: "1.02rem", fontWeight: 800, marginBottom: ".65rem" }}><TrendingDown size={17} color="#f59e0b" />Next skills to strengthen</h2>{focusSkills.length ? <div style={{ display: "grid", gap: ".6rem" }}>{focusSkills.slice(0, 4).map(({ skill, score, status }) => <div key={skill} style={{ borderTop: "1px solid var(--card-border)", paddingTop: ".55rem" }}><strong style={{ fontSize: ".86rem" }}>{skill} {score !== null && <span style={{ color: "var(--muted-fg)", fontWeight: 600 }}>· {score}%</span>}</strong><p style={{ color: "var(--muted-fg)", fontSize: ".79rem", marginTop: ".2rem" }}>{status === "Not assessed" ? "Take this assessment to see your current level." : "Review this area, then retry its assessment."}</p></div>)}</div> : <p style={{ color: "var(--muted-fg)", fontSize: ".86rem" }}>No unassessed or below-70% skills in this role. Review your Skill Plan for topic-level detail.</p>}<Link to="/quiz" className="btn btn-outline btn-sm" style={{ marginTop: ".8rem" }}>Assess skills <ArrowRight size={14} /></Link></section>
          <section className="card"><h2 style={{ display: "flex", alignItems: "center", gap: ".45rem", fontSize: "1.02rem", fontWeight: 800, marginBottom: ".65rem" }}><BadgeCheck size={17} color="#10b981" />Skills going well</h2>{fit.strengths.length ? <div style={{ display: "grid", gap: ".6rem" }}>{fit.strengths.map(({ skill, score }) => <div key={skill} style={{ display: "flex", justifyContent: "space-between", gap: ".6rem", borderTop: "1px solid var(--card-border)", paddingTop: ".55rem" }}><strong style={{ fontSize: ".86rem" }}>{skill}</strong><strong style={{ color: "#10b981", fontSize: ".86rem" }}>{score}%</strong></div>)}</div> : <p style={{ color: "var(--muted-fg)", fontSize: ".86rem" }}>Scores of 80%+ will show here after assessments.</p>}<Link to="/skill-plan" className="btn btn-outline btn-sm" style={{ marginTop: ".8rem" }}>Open Skill Plan <ArrowRight size={14} /></Link></section>
        </div>
      </> : <section className="card" style={{ textAlign: "center", padding: "1.5rem", color: "var(--muted-fg)" }}><Gauge size={28} color="var(--primary)" /><h2 style={{ color: "var(--foreground)", margin: ".5rem 0", fontSize: "1.05rem", fontWeight: 800 }}>{targetRole ? "No assessment score yet" : "Choose a role to begin"}</h2><p style={{ fontSize: ".88rem", marginBottom: ".9rem" }}>Career Fit compares your saved quiz scores with the skills needed for your selected role.</p><Link to="/quiz" className="btn btn-primary btn-sm">Start a skill assessment <ArrowRight size={14} /></Link></section>}
    </>}
  </div>;
}
