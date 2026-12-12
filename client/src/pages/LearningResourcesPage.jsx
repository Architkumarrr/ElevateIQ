import { useMemo, useState } from "react";
import { BookOpen, ExternalLink, Search } from "lucide-react";

const resources = [
  { technology: "HTML", description: "Structure accessible, semantic web pages and forms.", officialUrl: "https://developer.mozilla.org/en-US/docs/Web/HTML", beginnerUrl: "https://www.geeksforgeeks.org/html/html-tutorial/", quickNotes: ["Use semantic elements such as header, main and footer to describe page regions.", "Connect each form label to an input with matching for and id values.", "Write meaningful alt text for informative images; use empty alt for decoration.", "Keep heading levels in a logical order and use buttons for actions, links for navigation."] },
  { technology: "CSS", description: "Style layouts, responsive pages and visual components.", officialUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS", beginnerUrl: "https://www.geeksforgeeks.org/css/css-tutorial/", quickNotes: ["The box model is content + padding + border; margin adds outside spacing.", "Flexbox is useful for one-dimensional alignment; Grid handles rows and columns.", "Specificity and cascade decide which matching rule wins.", "Use media queries to adapt layouts to smaller screens."] },
  { technology: "JavaScript", description: "Learn the language behind browser and server-side interactivity.", officialUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", beginnerUrl: "https://www.geeksforgeeks.org/javascript/javascript-tutorial/", quickNotes: ["Prefer const by default; use let when a binding must be reassigned.", "map transforms items, filter selects items, and find returns the first match.", "Promises represent future results; async/await makes asynchronous flow easier to read.", "Use strict equality (===) to avoid implicit type conversion surprises."] },
  { technology: "React", description: "Build interfaces from reusable components, state and events.", officialUrl: "https://react.dev/learn", beginnerUrl: "https://www.geeksforgeeks.org/reactjs/react/", quickNotes: ["Components are reusable pieces of UI and should return a clear view of their data.", "Props pass information from a parent; state stores values that change over time.", "Call Hooks at the top level of React components or custom Hooks.", "Use effects to synchronize with external systems, not for every derived value."] },
  { technology: "Node.js", description: "Run JavaScript on the server and build API services.", officialUrl: "https://nodejs.org/en/learn", beginnerUrl: "https://www.geeksforgeeks.org/node-js/nodejs/", quickNotes: ["Node.js runs JavaScript outside the browser using the V8 engine.", "Modules help split server code into maintainable files.", "Async I/O lets a server handle waiting work without blocking every request.", "Validate request input and return useful HTTP status codes from API routes."] },
  { technology: "MongoDB", description: "Work with documents, collections, queries and Mongoose models.", officialUrl: "https://www.mongodb.com/docs/", beginnerUrl: "https://www.geeksforgeeks.org/mongodb/mongodb-an-introduction/", quickNotes: ["A database contains collections; a collection stores BSON documents.", "Each document has a unique _id field.", "Mongoose schemas describe fields and validate application data before saving.", "CRUD means create, read, update and delete; indexes can speed up frequent queries."] },
];

export default function LearningResourcesPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const technologies = ["All", ...resources.map(({ technology }) => technology)];
  const visible = useMemo(() => resources.filter((item) => (filter === "All" || item.technology === filter) && `${item.technology} ${item.description} ${item.quickNotes.join(" ")}`.toLowerCase().includes(search.toLowerCase())), [filter, search]);

  return <div className="page-container">
    <div className="page-header"><div><h1 className="page-title"><BookOpen className="text-primary-glow" size={29} /> Learning & Quick Notes</h1><p className="page-subtitle">Short original revision notes, official references, and beginner-friendly explanations.</p></div></div>
    <div className="alert" style={{ background: "var(--primary-light)", color: "var(--foreground)", marginBottom: "1.1rem", fontSize: ".84rem" }}>Use the quick notes for revision, beginner guides for examples, and official documentation as the source of truth. Notes below are original summaries, not copied documentation.</div>
    <div className="card" style={{ marginBottom: "1.2rem" }}>
      <label htmlFor="resource-search" style={{ display: "flex", alignItems: "center", gap: ".55rem", fontWeight: 700, marginBottom: ".6rem" }}><Search size={17} /> Search notes and resources</label>
      <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: ".8rem" }}><input id="resource-search" placeholder="Try ‘Flexbox’, ‘Hooks’ or MongoDB" value={search} onChange={(event) => setSearch(event.target.value)} /><select aria-label="Filter by technology" value={filter} onChange={(event) => setFilter(event.target.value)}>{technologies.map((technology) => <option key={technology}>{technology}</option>)}</select></div>
    </div>
    <div className="cards-grid cards-grid-3">
      {visible.map(({ technology, description, officialUrl, beginnerUrl, quickNotes }) => <article key={technology} className="card" style={{ display: "flex", flexDirection: "column", minHeight: 310 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".7rem" }}><span className="brand-icon-wrapper" style={{ width: 42, height: 42 }}><BookOpen size={20} /></span><span className="growth-badge">Beginner friendly</span></div>
        <h2 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: ".3rem" }}>{technology}</h2><p style={{ color: "var(--muted-fg)", fontSize: ".86rem" }}>{description}</p>
        <details style={{ marginTop: ".8rem", borderTop: "1px solid var(--card-border)", paddingTop: ".65rem" }}><summary style={{ cursor: "pointer", fontWeight: 750, fontSize: ".84rem", color: "var(--primary)" }}>Open quick revision notes</summary><ul style={{ paddingLeft: "1.1rem", display: "grid", gap: ".4rem", marginTop: ".6rem", color: "var(--muted-fg)", fontSize: ".8rem" }}>{quickNotes.map((note) => <li key={note}>{note}</li>)}</ul></details>
        <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", marginTop: "auto", paddingTop: ".9rem" }}><a className="btn btn-primary btn-sm" href={officialUrl} target="_blank" rel="noopener noreferrer">Official docs <ExternalLink size={14} /></a><a className="btn btn-outline btn-sm" href={beginnerUrl} target="_blank" rel="noopener noreferrer">Beginner guide <ExternalLink size={14} /></a></div>
      </article>)}
    </div>
    {!visible.length && <div className="card" style={{ textAlign: "center", color: "var(--muted-fg)" }}>No notes or resources match that search.</div>}
  </div>;
}
