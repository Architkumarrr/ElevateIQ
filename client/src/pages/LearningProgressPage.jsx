import { useEffect, useState } from "react";
import { AlertCircle, BookOpen, CheckCircle2, Circle, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../lib/api";

const statusOptions = ["Not Started", "In Progress", "Completed"];
const icons = { "Not Started": Circle, "In Progress": Clock3, Completed: CheckCircle2 };

export default function LearningProgressPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { let active = true; api.get("/learning-progress").then(({ data: result }) => { if (active) setData(result); }).catch((err) => { if (active) setError(err.response?.data?.message || "Could not load learning progress."); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  const update = async (technology, status) => {
    setSaving(technology); setError("");
    try { const { data: result } = await api.put(`/learning-progress/${encodeURIComponent(technology)}`, { status }); setData(result); }
    catch (err) { setError(err.response?.data?.message || "Could not save this progress update."); }
    finally { setSaving(""); }
  };
  return <div className="page-container">
    <div className="page-header"><div><h1 className="page-title"><BookOpen className="text-primary-glow" size={29} /> Learning Progress</h1><p className="page-subtitle">Track your learning across the technologies used in ElevateIQ.</p></div></div>
    {error && <div className="alert alert-error" style={{ marginBottom: "1rem" }}><AlertCircle size={16} />{error}</div>}
    {loading ? <div className="card" style={{ color: "var(--muted-fg)" }}>Loading saved progress…</div> : <>
      <section className="card" aria-label="Overall learning progress" style={{ marginBottom: "1.2rem" }}><div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center", marginBottom: ".55rem" }}><div><h2 style={{ fontSize: "1.08rem", fontWeight: 800 }}>Overall completion</h2><p style={{ color: "var(--muted-fg)", fontSize: ".88rem" }}>{data?.completed || 0} of {data?.total || 6} technologies completed</p></div><strong style={{ color: "var(--primary)", fontSize: "1.7rem" }}>{data?.overallPercentage || 0}%</strong></div><div role="progressbar" aria-valuenow={data?.overallPercentage || 0} aria-valuemin="0" aria-valuemax="100" style={{ height: 10, overflow: "hidden", borderRadius: 10, background: "var(--muted-bg)" }}><div style={{ width: `${data?.overallPercentage || 0}%`, height: "100%", background: "linear-gradient(90deg, #6366f1, #a855f7)", transition: "width .2s ease" }} /></div></section>
      <div className="cards-grid cards-grid-3">{(data?.technologies || []).map(({ technology, status }) => { const Icon = icons[status]; return <article className="card" key={technology}><div style={{ display: "flex", justifyContent: "space-between", gap: ".5rem", alignItems: "center", marginBottom: ".8rem" }}><h2 style={{ fontSize: "1.05rem", fontWeight: 800 }}>{technology}</h2><Icon size={19} color="var(--primary)" /></div><label htmlFor={`progress-${technology}`} style={{ display: "block", color: "var(--muted-fg)", fontSize: ".84rem", marginBottom: ".45rem" }}>Learning status</label><select id={`progress-${technology}`} value={status} disabled={saving === technology} onChange={(event) => update(technology, event.target.value)}>{statusOptions.map((option) => <option key={option}>{option}</option>)}</select><div style={{ height: 6, borderRadius: 8, background: "var(--muted-bg)", marginTop: ".85rem", overflow: "hidden" }}><div style={{ width: status === "Completed" ? "100%" : status === "In Progress" ? "50%" : "0%", height: "100%", background: "var(--primary)" }} /></div></article>; })}</div>
      <div style={{ display: "flex", gap: ".7rem", flexWrap: "wrap", marginTop: "1.2rem" }}><Link className="btn btn-outline btn-sm" to="/learning-resources">Browse learning resources</Link><Link className="btn btn-primary btn-sm" to="/skill-plan">View skill improvement plan</Link></div>
    </>}
  </div>;
}
