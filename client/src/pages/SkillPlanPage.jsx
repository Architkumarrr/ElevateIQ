import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowRight, BookOpen, CheckCircle2, ChevronDown, CircleHelp, Flame, Target, TrendingDown, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../lib/api";

const statusColor = { Improve: "#f59e0b", Practice: "#6366f1", Strong: "#10b981" };
const emptyTechnologies = [];

export default function SkillPlanPage() {
  const [plan, setPlan] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get("/quiz/improvement-plan")
      .then(({ data }) => { if (active) setPlan(data); })
      .catch((err) => { if (active) setError(err.response?.data?.message || "Could not build your skill analysis."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const technologies = plan?.technologies || emptyTechnologies;
  const allTopics = useMemo(() => technologies.flatMap((technology) => technology.topics.map((topic) => ({ ...topic, category: technology.category }))), [technologies]);
  const strongestTopic = [...allTopics].filter((topic) => topic.status === "Strong").sort((a, b) => b.percentage - a.percentage)[0];
  const priorityTopics = [...allTopics].filter((topic) => topic.status === "Improve").sort((a, b) => a.percentage - b.percentage).slice(0, 3);
  const filteredTechnologies = categoryFilter === "All" ? technologies : technologies.filter((technology) => technology.category === categoryFilter);

  return <div className="page-container">
    <div className="page-header" style={{ alignItems: "center" }}>
      <div><div className="hero-pill-badge" style={{ marginBottom: ".5rem" }}><Target size={13} /><span>Evidence-based study guide</span></div><h1 className="page-title">Skill Analysis & Plan</h1><p className="page-subtitle">See what your quiz answers show, then get a clear next step for each weak topic.</p></div>
      <Link className="btn btn-primary btn-sm" to="/quiz">Take an assessment <ArrowRight size={15} /></Link>
    </div>

    {error && <div className="alert alert-error" style={{ marginBottom: "1rem" }}><AlertCircle size={16} />{error}</div>}
    {loading ? <div className="card" style={{ color: "var(--muted-fg)" }}>Reading your saved answers and topic tags…</div> : !error && !technologies.length ? <div className="card" style={{ textAlign: "center", padding: "2.2rem 1.3rem" }}><Target size={30} color="var(--primary)" /><h2 style={{ margin: ".65rem 0 .35rem", fontWeight: 800 }}>Your analysis starts with a quiz</h2><p style={{ color: "var(--muted-fg)", marginBottom: "1rem" }}>Take a skill assessment. Your score and topic-level answers will appear here automatically.</p><Link className="btn btn-primary" to="/quiz">Start your first assessment</Link></div> : !error && <>
      <div className="alert" style={{ background: "var(--primary-light)", color: "var(--foreground)", marginBottom: "1.1rem", fontSize: ".86rem" }}><CircleHelp size={17} />{plan.rules.note} This is a transparent analysis of your saved quiz answers, not AI-generated advice.</div>

      <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))", marginBottom: "1.2rem" }}>
        <article className="card"><span style={{ color: "var(--muted-fg)", fontSize: ".8rem" }}>Quizzes analyzed</span><strong style={{ display: "block", fontSize: "1.55rem", marginTop: ".18rem" }}>{plan.summary?.assessmentCount ?? technologies.reduce((n, item) => n + item.attempts, 0)}</strong><span style={{ color: "var(--muted-fg)", fontSize: ".75rem" }}>saved attempts</span></article>
        <article className="card"><span style={{ color: "var(--muted-fg)", fontSize: ".8rem" }}>Topics reviewed</span><strong style={{ display: "block", fontSize: "1.55rem", marginTop: ".18rem" }}>{allTopics.length}</strong><span style={{ color: "var(--muted-fg)", fontSize: ".75rem" }}>from tagged answers</span></article>
        <article className="card"><span style={{ color: "var(--muted-fg)", fontSize: ".8rem" }}>Priority topics</span><strong style={{ display: "block", fontSize: "1.55rem", marginTop: ".18rem", color: priorityTopics.length ? "#f59e0b" : "#10b981" }}>{plan.summary?.weakTopicCount ?? allTopics.filter((item) => item.status === "Improve").length}</strong><span style={{ color: "var(--muted-fg)", fontSize: ".75rem" }}>below 70% accuracy</span></article>
        <article className="card"><span style={{ color: "var(--muted-fg)", fontSize: ".8rem" }}>Strongest topic</span><strong style={{ display: "block", fontSize: "1.05rem", marginTop: ".45rem", color: "#10b981" }}>{strongestTopic?.topic || "Keep practicing"}</strong><span style={{ color: "var(--muted-fg)", fontSize: ".75rem" }}>{strongestTopic ? `${strongestTopic.percentage}% · ${strongestTopic.category}` : "An 80%+ topic appears here"}</span></article>
      </div>

      <section className="card" style={{ marginBottom: "1.2rem", background: "linear-gradient(120deg, var(--card-bg), var(--primary-light))", border: "1px solid var(--card-border)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: ".8rem" }}><div><h2 style={{ display: "flex", alignItems: "center", gap: ".45rem", fontSize: "1.08rem", fontWeight: 800 }}><Flame size={18} color="#f59e0b" />Your next study priorities</h2><p style={{ color: "var(--muted-fg)", fontSize: ".82rem", marginTop: ".2rem" }}>Start with the lowest topic accuracy. Each step is based on your own quiz history.</p></div><Link to="/learning-resources" className="btn btn-outline btn-sm">Open quick notes <BookOpen size={14} /></Link></div>
        {priorityTopics.length ? <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: ".7rem" }}>{priorityTopics.map((topic, index) => {
          const detail = technologies.find((technology) => technology.category === topic.category)?.weakTopics.find((weak) => weak.topic === topic.topic);
          return <article key={`${topic.category}-${topic.topic}`} style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--radius-md)", padding: ".85rem" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: ".5rem" }}><span className="growth-badge">Priority {index + 1}</span><strong style={{ color: "#f59e0b" }}>{topic.percentage}%</strong></div><h3 style={{ fontSize: ".94rem", fontWeight: 800, marginTop: ".55rem" }}>{topic.topic}</h3><p style={{ color: "var(--muted-fg)", fontSize: ".76rem", marginTop: ".1rem" }}>{topic.category} · {topic.total} answers</p><p style={{ color: "var(--muted-fg)", fontSize: ".82rem", marginTop: ".5rem" }}>{detail?.suggestion || `Review ${topic.topic}, then retry its assessment questions.`}</p></article>;
        })}</div> : <div style={{ display: "flex", alignItems: "center", gap: ".5rem", color: "#10b981", fontSize: ".88rem" }}><CheckCircle2 size={17} />No topic is below the improvement threshold. Keep taking quizzes to expand this analysis.</div>}
      </section>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: ".8rem", flexWrap: "wrap", marginBottom: ".8rem" }}><div><h2 style={{ fontSize: "1.12rem", fontWeight: 800 }}>Performance by technology</h2><p style={{ color: "var(--muted-fg)", fontSize: ".82rem" }}>Latest quiz score, change from your previous attempt, and topic accuracy.</p></div><label style={{ display: "grid", gap: ".25rem", minWidth: 180, color: "var(--muted-fg)", fontSize: ".76rem" }}>Filter technology<select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All</option>{technologies.map((technology) => <option key={technology.category}>{technology.category}</option>)}</select></label></div>

      <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 330px), 1fr))" }}>
        {filteredTechnologies.map((technology) => {
          const change = technology.scoreChange;
          const TrendIcon = change === null || change === 0 ? CircleHelp : change > 0 ? TrendingUp : TrendingDown;
          const trendColor = change === null || change === 0 ? "var(--muted-fg)" : change > 0 ? "#10b981" : "#f59e0b";
          return <section className="card" key={technology.category}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: ".8rem", alignItems: "start" }}><div><h3 style={{ fontSize: "1.08rem", fontWeight: 800 }}>{technology.category}</h3><p style={{ color: "var(--muted-fg)", fontSize: ".78rem", marginTop: ".15rem" }}>{technology.attempts} recent {technology.attempts === 1 ? "attempt" : "attempts"}</p></div><strong style={{ color: "var(--primary)", fontSize: "1.45rem" }}>{technology.latestPercentage}%</strong></div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: ".7rem", margin: ".55rem 0 .35rem" }}><span style={{ color: "var(--muted-fg)", fontSize: ".77rem" }}>Latest score · {technology.latestCorrect}/{technology.latestTotal} correct</span><span style={{ display: "inline-flex", alignItems: "center", gap: ".2rem", color: trendColor, fontSize: ".75rem", fontWeight: 700 }}><TrendIcon size={14} />{change === null ? "First quiz" : change === 0 ? "No change" : `${change > 0 ? "+" : ""}${change} pts`}</span></div>
            {technology.recentScores?.length > 1 && <div role="img" aria-label={`Recent scores for ${technology.category}: ${technology.recentScores.slice().reverse().map((item) => item.score).join(", ")} percent`} style={{ height: 52, display: "flex", alignItems: "end", gap: 6, padding: ".35rem 0 .1rem", borderBottom: "1px solid var(--card-border)", marginBottom: ".55rem" }}>{technology.recentScores.slice().reverse().map((item, index) => <div key={`${item.date}-${index}`} title={`${item.score}% · ${new Date(item.date).toLocaleDateString()}`} style={{ flex: "0 0 18px", height: `${Math.max(5, item.score * .42)}px`, borderRadius: "4px 4px 0 0", background: index === technology.recentScores.length - 1 ? "var(--primary)" : "var(--primary-light)", border: "1px solid var(--primary)" }} />)}</div>}
            <div style={{ display: "grid", gap: ".55rem", marginTop: ".7rem" }}>{technology.topics.length ? technology.topics.map((topic) => {
              const color = statusColor[topic.status];
              const suggestion = technology.weakTopics.find((item) => item.topic === topic.topic)?.suggestion;
              return <div key={topic.topic} style={{ borderTop: "1px solid var(--card-border)", paddingTop: ".55rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: ".6rem", fontSize: ".82rem" }}><strong>{topic.topic}</strong><span style={{ color, fontWeight: 750 }}>{topic.percentage}% · {topic.status}</span></div>
                <div role="progressbar" aria-label={`${topic.topic} accuracy`} aria-valuenow={topic.percentage} aria-valuemin="0" aria-valuemax="100" style={{ height: 5, borderRadius: 8, background: "var(--muted-bg)", overflow: "hidden", marginTop: ".35rem" }}><div style={{ width: `${topic.percentage}%`, height: "100%", background: color }} /></div>
                {suggestion && <p style={{ color: "var(--muted-fg)", fontSize: ".78rem", marginTop: ".35rem" }}><strong>Next step:</strong> {suggestion}</p>}
              </div>;
            }) : <p style={{ color: "var(--muted-fg)", fontSize: ".84rem" }}>This saved quiz has no topic tags, so topic-level analysis is not available yet.</p>}</div>
            {technology.weakTopics.find((topic) => topic.resourceUrl)?.resourceUrl && <a href={technology.weakTopics.find((topic) => topic.resourceUrl).resourceUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ marginTop: ".8rem" }}><BookOpen size={14} /> Study {technology.category} resource</a>}
          </section>;
        })}
      </div>
      <div className="card" style={{ marginTop: "1.1rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}><div><h2 style={{ fontSize: "1rem", fontWeight: 800 }}>Keep the loop going</h2><p style={{ color: "var(--muted-fg)", fontSize: ".82rem", marginTop: ".2rem" }}>Revise a priority topic, then compare your next attempt with this trend.</p></div><div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}><Link to="/learning-resources" className="btn btn-outline btn-sm">Quick revision notes</Link><Link to="/quiz" className="btn btn-primary btn-sm">Retake a quiz <ChevronDown size={14} /></Link></div></div>
    </>}
  </div>;
}
