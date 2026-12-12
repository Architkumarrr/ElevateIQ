import { useEffect, useState } from "react";
import { AlertCircle, ArrowRight, BookOpen, CheckCircle2, Target, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../lib/api";

export default function SkillPlanPage() {
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { let active = true; api.get("/quiz/improvement-plan").then(({ data }) => { if (active) setPlan(data); }).catch((err) => { if (active) setError(err.response?.data?.message || "Could not build your skill improvement plan."); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  return <div className="page-container">
    <div className="page-header"><div><h1 className="page-title"><Target className="text-primary-glow" size={29} /> Skill Improvement Plan</h1><p className="page-subtitle">A transparent topic-by-topic view based on your saved assessment answers.</p></div><Link className="btn btn-primary btn-sm" to="/quiz">Take assessment <ArrowRight size={15} /></Link></div>
    {error && <div className="alert alert-error" style={{ marginBottom: "1rem" }}><AlertCircle size={16} />{error}</div>}
    {loading ? <div className="card" style={{ color: "var(--muted-fg)" }}>Analyzing your assessment history…</div> : !plan?.technologies?.length ? <div className="card" style={{ textAlign: "center", padding: "2rem" }}><Target size={30} color="var(--primary)" /><h2 style={{ margin: ".6rem 0", fontWeight: 800 }}>Take your first assessment</h2><p style={{ color: "var(--muted-fg)", marginBottom: "1rem" }}>Topic insights appear here after a quiz is submitted and saved.</p><Link className="btn btn-primary" to="/quiz">Start an assessment</Link></div> : <>
      <div className="alert" style={{ background: "var(--primary-light)", color: "var(--foreground)", marginBottom: "1.2rem" }}><TrendingUp size={17} />{plan.rules.note} Results combine saved question outcomes across all attempts.</div>
      <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>{plan.technologies.map((tech) => <section className="card" key={tech.category}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: ".8rem", alignItems: "start", marginBottom: ".8rem" }}><div><h2 style={{ fontSize: "1.15rem", fontWeight: 800 }}>{tech.category}</h2><p style={{ color: "var(--muted-fg)", fontSize: ".84rem" }}>Latest: {tech.latestCorrect}/{tech.latestTotal} correct</p></div><strong style={{ fontSize: "1.35rem", color: "var(--primary)" }}>{tech.latestPercentage}%</strong></div>
        <p style={{ color: "var(--muted-fg)", fontSize: ".8rem", marginBottom: ".75rem" }}>Topic accuracy across {tech.topics.reduce((total, item) => total + item.total, 0)} saved question answers</p>
        {tech.topics.length ? <div style={{ display: "grid", gap: ".7rem" }}>{tech.topics.map((topic) => <div key={topic.topic} style={{ borderTop: "1px solid var(--card-border)", paddingTop: ".65rem" }}><div style={{ display: "flex", justifyContent: "space-between", gap: ".5rem", fontSize: ".88rem" }}><span>{topic.topic}</span><strong>{topic.percentage}% · {topic.status}</strong></div>{topic.status === "Improve" && <p style={{ fontSize: ".83rem", color: "var(--muted-fg)", marginTop: ".4rem" }}><strong>Try:</strong> {plan.technologies.find((item) => item.category === tech.category).weakTopics.find((weak) => weak.topic === topic.topic)?.suggestion}</p>}</div>)}</div> : <p style={{ color: "var(--muted-fg)", fontSize: ".88rem" }}>Older saved answers do not include topic tags. New assessments will include topic-level analysis.</p>}
        {tech.weakTopics.length > 0 && tech.weakTopics[0].resourceUrl && <a href={tech.weakTopics[0].resourceUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ marginTop: ".85rem" }}><BookOpen size={14} /> Recommended {tech.category} resource</a>}
        {tech.weakTopics.length === 0 && tech.topics.length > 0 && <p style={{ color: "var(--primary)", fontSize: ".85rem", marginTop: ".8rem" }}><CheckCircle2 size={14} style={{ verticalAlign: "middle" }} /> No topic below the improvement threshold.</p>}
      </section>)}</div>
      <div className="card" style={{ marginTop: "1.2rem" }}><h2 style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: ".55rem" }}>Simple action plan</h2><ol style={{ paddingLeft: "1.25rem", color: "var(--muted-fg)", display: "grid", gap: ".35rem", fontSize: ".9rem" }}><li>Start with the lowest-scoring topic marked Improve.</li><li>Review its official documentation and complete the suggested practice task.</li><li>Retake that technology assessment and compare your topic accuracy.</li></ol><Link to="/learning-resources" className="btn btn-outline btn-sm" style={{ marginTop: ".8rem" }}>All learning resources</Link></div>
    </>}
  </div>;
}
