import { useMemo, useState } from "react";
import { BookOpen, ExternalLink, Search } from "lucide-react";

const resources = [
  { technology: "HTML", description: "Learn how to structure accessible, semantic web pages and forms.", level: "Beginner friendly", url: "https://developer.mozilla.org/en-US/docs/Web/HTML" },
  { technology: "CSS", description: "Explore selectors, layout, responsive styling, and visual presentation.", level: "Beginner friendly", url: "https://developer.mozilla.org/en-US/docs/Web/CSS" },
  { technology: "JavaScript", description: "Study the language fundamentals behind interactive web applications.", level: "Beginner friendly", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
  { technology: "React", description: "Get started with components, state, events, and building React interfaces.", level: "Beginner friendly", url: "https://react.dev/learn" },
  { technology: "Node.js", description: "Learn the JavaScript runtime and how to build server side applications.", level: "Beginner friendly", url: "https://nodejs.org/en/learn" },
  { technology: "MongoDB", description: "Explore documents, collections, queries, and MongoDB fundamentals.", level: "Beginner friendly", url: "https://www.mongodb.com/docs/" },
];

export default function LearningResourcesPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const technologies = ["All", ...resources.map(({ technology }) => technology)];
  const visible = useMemo(() => resources.filter((item) => (filter === "All" || item.technology === filter) && `${item.technology} ${item.description}`.toLowerCase().includes(search.toLowerCase())), [filter, search]);
  return <div className="page-container">
    <div className="page-header"><div><h1 className="page-title"><BookOpen className="text-primary-glow" size={29} /> Learning Resources</h1><p className="page-subtitle">A quick path to the official documentation for your learning stack.</p></div></div>
    <div className="card" style={{ marginBottom: "1.3rem" }}>
      <label htmlFor="resource-search" style={{ display: "flex", alignItems: "center", gap: ".55rem", fontWeight: 700, marginBottom: ".6rem" }}><Search size={17} /> Search and filter resources</label>
      <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: ".8rem" }}>
        <input id="resource-search" placeholder="Search technology or topic" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Filter by technology" value={filter} onChange={(event) => setFilter(event.target.value)}>{technologies.map((technology) => <option key={technology}>{technology}</option>)}</select>
      </div>
    </div>
    <div className="cards-grid cards-grid-3">
      {visible.map(({ technology, description, level, url }) => <article key={technology} className="card hover-scale" style={{ display: "flex", flexDirection: "column", minHeight: 215 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".8rem" }}><span className="brand-icon-wrapper" style={{ width: 44, height: 44 }}><BookOpen size={21} /></span><span className="growth-badge">{level}</span></div>
        <h2 style={{ fontSize: "1.15rem", fontWeight: 800, marginBottom: ".35rem" }}>{technology}</h2><p style={{ color: "var(--muted-fg)", fontSize: ".9rem", flex: 1 }}>{description}</p>
        <a className="btn btn-primary btn-sm" href={url} target="_blank" rel="noopener noreferrer" style={{ alignSelf: "flex-start", marginTop: "1rem" }}>Learn More <ExternalLink size={15} /></a>
      </article>)}
    </div>
    {!visible.length && <div className="card" style={{ textAlign: "center", color: "var(--muted-fg)" }}>No resources match that search.</div>}
  </div>;
}
