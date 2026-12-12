import { useEffect, useRef, useState } from "react";
import { Download, Eye, FileText, Pencil, RotateCcw, Save, Trash2, Check, AlertCircle } from "lucide-react";
import api from "../lib/api";

const STARTER = `# [Your Name]
**[Target Role]** | [City] | [Email] | [Phone]

## Career Objective
Write a short objective that explains your goals and the value you bring.

## Education
[Degree] | [Institution] | [Graduation year]

## Skills
- [Relevant skills]

## Projects
### [Project name]
- [What you built, tools used, and outcome]

## Experience
### [Role or Internship] | [Organization]
- [Your contribution and outcome]

## Certifications
- [Certification name] | [Year]
`;

export default function ResumePage() {
  const [content, setContent] = useState("");
  const [hasResume, setHasResume] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const previewRef = useRef(null);

  useEffect(() => {
    api.get("/resume")
      .then(({ data }) => { setContent(data?.content || ""); setHasResume(Boolean(data?._id)); })
      .catch((err) => setError(err.response?.data?.message || "Could not load your saved resume."))
      .finally(() => setLoading(false));
  }, []);

  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(""), 3000); };
  const save = async () => {
    setSaving(true); setError("");
    try { const { data } = await api.put("/resume", { content }); setHasResume(Boolean(data._id)); notify("Resume saved to your account."); }
    catch (err) { setError(err.response?.data?.message || "Could not save your resume."); }
    finally { setSaving(false); }
  };
  const remove = async () => {
    if (!window.confirm("Delete your saved resume? This cannot be undone.")) return;
    try { await api.delete("/resume"); setContent(""); setHasResume(false); notify("Resume deleted."); }
    catch (err) { setError(err.response?.data?.message || "Could not delete your resume."); }
  };
  const loadStarter = () => {
    if (content.trim() && !window.confirm("Replace the current draft with a blank starter template?")) return;
    setContent(STARTER); notify("Starter template loaded. Remember to save your changes.");
  };
  const download = async () => {
    if (!content.trim()) { setError("Add resume content before exporting a PDF."); return; }
    try {
      const { default: html2pdf } = await import("html2pdf.js");
      await html2pdf().set({ margin: [0.5, 0.5, 0.5, 0.5], filename: "ElevateIQ_Resume.pdf", image: { type: "jpeg", quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: "in", format: "letter", orientation: "portrait" } }).from(previewRef.current).save();
    } catch { setError("Could not create the PDF. Please try again."); }
  };

  if (loading) return <div className="page-container" style={{ textAlign: "center", padding: "6rem 0", color: "var(--muted-fg)" }}>Loading your resume…</div>;

  return <div className="page-container">
    <div className="page-header"><div><h1 className="page-title"><FileText className="text-primary-glow" size={30} /> Resume Builder</h1><p className="page-subtitle">Write, preview, save and download your resume.</p></div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", flexWrap: "wrap" }}>
        <button className="btn btn-outline btn-sm" onClick={loadStarter}><RotateCcw size={14} /> Starter Template</button>
        {hasResume && <button className="btn btn-outline btn-sm" onClick={remove}><Trash2 size={14} /> Delete</button>}
        <button className="btn btn-primary btn-sm" onClick={save} disabled={saving}><Save size={14} /> {saving ? "Saving…" : "Save Resume"}</button>
        <button className="btn btn-outline btn-sm" onClick={download}><Download size={14} /> Download PDF</button>
      </div>
    </div>
    {error && <div className="alert alert-error" style={{ maxWidth: 700, marginBottom: "1rem" }}><AlertCircle size={16} />{error}</div>}
    {toast && <div className="alert alert-success" style={{ maxWidth: 500, marginBottom: "1rem" }}><Check size={16} />{toast}</div>}
    <div className="resume-layout">
      <section className="card editor-pane"><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}><div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, fontSize: "0.9rem" }}><Pencil size={15} color="var(--primary)" /> Resume Editor</div><span style={{ fontSize: "0.75rem", color: "var(--muted-fg)" }}>Markdown</span></div><textarea className="editor-textarea" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Write your resume here or load the starter template…" rows={25} aria-label="Resume content" /></section>
      <section className="preview-pane"><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem", borderBottom: "1px solid var(--card-border)", paddingBottom: "0.5rem" }}><div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, fontSize: "0.9rem" }}><Eye size={15} color="var(--primary)" /> Live Preview</div><button className="btn btn-outline btn-sm" onClick={download}><Download size={12} /> PDF</button></div><div ref={previewRef} className="resume-sheet" dangerouslySetInnerHTML={{ __html: renderMarkdownResume(content) }} /></section>
    </div>
  </div>;
}

function renderMarkdownResume(markdown) {
  if (!markdown) return "<p style='color:#64748b;text-align:center'>Your live preview will appear here.</p>";
  const escaped = markdown.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
  return escaped.split("\n").map((line) => {
    if (line.startsWith("### ")) return `<h3>${inlineMarkdown(line.slice(4))}</h3>`;
    if (line.startsWith("## ")) return `<h2>${inlineMarkdown(line.slice(3))}</h2>`;
    if (line.startsWith("# ")) return `<h1>${inlineMarkdown(line.slice(2))}</h1>`;
    if (line.startsWith("- ")) return `<p style="margin-left:1rem">• ${inlineMarkdown(line.slice(2))}</p>`;
    if (!line.trim()) return "<br />";
    return `<p>${inlineMarkdown(line)}</p>`;
  }).join("");
}

function inlineMarkdown(text) {
  return text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
}
