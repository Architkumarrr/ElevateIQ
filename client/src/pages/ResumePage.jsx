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
  const latexDetected = looksLikeLatex(content);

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
      <section className="card editor-pane"><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}><div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, fontSize: "0.9rem" }}><Pencil size={15} color="var(--primary)" /> Resume Editor</div><span style={{ fontSize: "0.75rem", color: "var(--muted-fg)" }}>Markdown / LaTeX</span></div><textarea className="editor-textarea" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Paste LaTeX or write your resume in Markdown…" rows={25} aria-label="Resume content" /><p style={{ margin: ".55rem 0 0", fontSize: ".78rem", color: "var(--muted-fg)" }}>{latexDetected ? "LaTeX detected — converted automatically in preview and PDF." : "LaTeX resumes convert automatically; Markdown is also supported."}</p></section>
      <section className="preview-pane"><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem", borderBottom: "1px solid var(--card-border)", paddingBottom: "0.5rem" }}><div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, fontSize: "0.9rem" }}><Eye size={15} color="var(--primary)" /> Live Preview</div><button className="btn btn-outline btn-sm" onClick={download}><Download size={12} /> PDF</button></div><div ref={previewRef} className="resume-sheet" dangerouslySetInnerHTML={{ __html: renderResumePreview(content) }} /></section>
    </div>
  </div>;
}

function renderResumePreview(source) {
  return looksLikeLatex(source) ? renderLatexResume(source) : renderMarkdownResume(source);
}

function looksLikeLatex(source) {
  return /\\(?:documentclass|begin\s*\{document\}|section\*?\s*\{|subsection\*?\s*\{|textbf\s*\{)/.test(source || "");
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

function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function readGroup(source, start) {
  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    if (source[index] === "}") {
      depth -= 1;
      if (depth === 0) return { value: source.slice(start + 1, index), next: index + 1 };
    }
  }
  return { value: source.slice(start + 1), next: source.length };
}

function inlineLatex(source) {
  let html = "";
  for (let index = 0; index < source.length;) {
    const char = source[index];
    if (char === "\\") {
      if (source[index + 1] === "\\") {
        html += "<br />";
        index += 2;
        if (source[index] === "[") {
          const close = source.indexOf("]", index);
          if (close !== -1) index = close + 1;
        }
        continue;
      }
      const command = source.slice(index + 1).match(/^([a-zA-Z]+|.)/);
      if (!command) { index += 1; continue; }
      const name = command[1];
      index += name.length + 1;
      if (["%", "$", "#", "_", "&", "{", "}"].includes(name)) { html += escapeHtml(name); continue; }
      while (source[index] === " ") index += 1;
      const hasGroup = source[index] === "{";
      const first = hasGroup ? readGroup(source, index) : null;
      if (name === "textbf" || name === "bf") { if (first) html += `<strong>${inlineLatex(first.value)}</strong>`; }
      else if (["textit", "emph", "textsl"].includes(name)) { if (first) html += `<em>${inlineLatex(first.value)}</em>`; }
      else if (name === "underline") { if (first) html += `<u>${inlineLatex(first.value)}</u>`; }
      else if (name === "href" && first) {
        const secondStart = first.next;
        if (source[secondStart] === "{") {
          const second = readGroup(source, secondStart);
          const url = first.value.trim();
          const label = inlineLatex(second.value);
          html += /^(https?:\/\/|mailto:)/i.test(url) ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label}</a>` : label;
          index = second.next;
        }
      } else if (["quad", "qquad", "enspace", ",", ";"].includes(name)) html += "&nbsp;&nbsp;";
      else if (name === "LaTeX") html += "LaTeX";
      else if (first) { html += inlineLatex(first.value); index = first.next; }
      if (first && name !== "href") index = first.next;
      continue;
    }
    if (char === "{") {
      const group = readGroup(source, index);
      html += inlineLatex(group.value);
      index = group.next;
      continue;
    }
    if (char === "~") html += "&nbsp;";
    else html += escapeHtml(char);
    index += 1;
  }
  return html;
}

function renderLatexResume(source) {
  if (!source.trim()) return "<p style='color:#64748b;text-align:center'>Your live preview will appear here.</p>";
  let body = source.replace(/(^|[^\\])%[^\r\n]*/g, "$1");
  const bodyStart = body.indexOf("\\begin{document}");
  if (bodyStart !== -1) body = body.slice(bodyStart + "\\begin{document}".length);
  body = body.replace(/\\end\{document\}[\s\S]*$/, "");
  const output = [];
  let list = "";
  let centered = false;
  const closeList = () => { if (list) { output.push(`</${list}>`); list = ""; } };
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || /^\\(?:vspace|hspace|thispagestyle|pagestyle|noindent|smallskip|medskip|bigskip)\b/.test(line)) continue;
    if (/^\\begin\{center\}/.test(line)) { closeList(); centered = true; output.push('<div style="text-align:center">'); continue; }
    if (/^\\end\{center\}/.test(line)) { closeList(); if (centered) output.push("</div>"); centered = false; continue; }
    if (/^\\begin\{(itemize|enumerate)\}/.test(line)) { closeList(); list = line.includes("enumerate") ? "ol" : "ul"; output.push(`<${list}>`); continue; }
    if (/^\\end\{(itemize|enumerate)\}/.test(line)) { closeList(); continue; }
    const section = line.match(/^\\(section|subsection)\*?\s*\{(.*)\}\s*$/);
    if (section) { closeList(); const tag = section[1] === "section" ? "h2" : "h3"; output.push(`<${tag}>${inlineLatex(section[2])}</${tag}>`); continue; }
    const item = line.match(/^\\item\s*(.*)$/);
    if (item) {
      if (!list) { list = "ul"; output.push("<ul>"); }
      output.push(`<li>${inlineLatex(item[1])}</li>`);
      continue;
    }
    closeList();
    const stripped = line.replace(/\\(?:centering|raggedright|raggedleft|bfseries|itshape|small|large|Large|LARGE|huge|Huge|normalsize)\b/g, "").trim();
    if (!stripped) continue;
    const content = inlineLatex(stripped);
    output.push(centered ? `<p style="text-align:center">${content}</p>` : `<p>${content}</p>`);
  }
  closeList();
  if (centered) output.push("</div>");
  return output.join("") || "<p style='color:#64748b;text-align:center'>Paste a LaTeX resume to see its preview.</p>";
}
