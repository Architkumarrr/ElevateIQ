import { useEffect, useState } from "react";
import api from "../lib/api";
import {
  Briefcase, Plus, Pencil, Trash2, X, Check,
  Building2, Calendar, DollarSign, User, FileText, Search, MapPin
} from "lucide-react";

const STATUSES = ["APPLIED", "INTERVIEW_SCHEDULED", "OFFERED", "REJECTED"];

const STATUS_CONFIG = {
  APPLIED: { label: "Applied", badgeClass: "badge-applied" },
  INTERVIEW_SCHEDULED: { label: "Interview", badgeClass: "badge-interview" },
  OFFERED: { label: "Offered", badgeClass: "badge-offered" },
  REJECTED: { label: "Rejected", badgeClass: "badge-rejected" },
};

const emptyForm = {
  companyName: "",
  jobRole: "",
  location: "",
  jobDescription: "",
  status: "APPLIED",
  contactName: "",
  contactInfo: "",
  salary: "",
  appliedDate: new Date().toISOString().slice(0, 10),
  userNote: ""
};

function AppModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || emptyForm);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSave(form);
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <div className="brand-icon-wrapper" style={{ width: 34, height: 34 }}>
              <Briefcase size={18} />
            </div>
            <div>
              <h2 className="modal-title">{initial ? "Edit Application" : "Track New Job Application"}</h2>
              <p style={{ fontSize: "0.8rem", color: "var(--muted-fg)" }}>Keep notes, contacts, and stages organized</p>
            </div>
          </div>
          <button className="theme-toggle-btn" onClick={onClose} style={{ width: 32, height: 32 }}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label><Building2 size={14} /> Company</label>
              <input
                required
                placeholder="e.g. Microsoft"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label><Briefcase size={14} /> Job Role</label>
              <input
                required
                placeholder="e.g. Full Stack Developer"
                value={form.jobRole}
                onChange={(e) => setForm({ ...form, jobRole: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Status Stage</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace("_", " ")}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label><MapPin size={14} /> Job Location</label>
              <input placeholder="e.g. Bengaluru / Remote" value={form.location || ""} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>

            <div className="form-group">
              <label><Calendar size={14} /> Applied Date</label>
              <input
                type="date"
                value={form.appliedDate ? form.appliedDate.slice(0, 10) : ""}
                onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label><DollarSign size={14} /> Salary Offered / Expected (₹)</label>
              <input
                type="number"
                placeholder="e.g. 1800000"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label><User size={14} /> Recruiter / Contact Name</label>
              <input
                placeholder="e.g. Jane Recruiter"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: "0.5rem" }}>
            <label><FileText size={14} /> Personal Notes & Interview Steps</label>
            <textarea
              rows={3}
              placeholder="Add interview dates, key questions asked, or follow-up notes..."
              value={form.userNote}
              onChange={(e) => setForm({ ...form, userNote: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1.5rem" }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary glow-btn" disabled={loading}>
              {loading ? "Saving Application..." : "Save Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  useEffect(() => {
    api.get("/applications")
      .then((res) => setApps(res.data))
      .catch((err) => showToast(err.response?.data?.message || "Could not load applications."))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (form) => {
    try {
      if (modal && typeof modal === "object") {
        const { data } = await api.put(`/applications/${modal._id}`, form);
        setApps(apps.map((a) => (a._id === modal._id ? data : a)));
      } else {
        const { data } = await api.post("/applications", form);
        setApps([data, ...apps]);
      }
      setModal(null);
      showToast("Application saved successfully!");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save application.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this application?")) return;
    try {
      await api.delete(`/applications/${id}`);
      setApps(apps.filter((a) => a._id !== id));
      showToast("Application deleted.");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete application.");
    }
  };

  const filtered = apps
    .filter((a) => filter === "ALL" || a.status === filter)
    .filter((a) =>
      search === "" ||
      a.companyName.toLowerCase().includes(search.toLowerCase()) ||
      a.jobRole.toLowerCase().includes(search.toLowerCase())
    );

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = apps.filter((a) => a.status === s).length;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: "center", padding: "6rem 0" }}>
        <Briefcase size={36} className="text-primary-glow brand-sparkle" />
        <p style={{ marginTop: "1rem", color: "var(--muted-fg)", fontWeight: 600 }}>
          Loading your job tracker...
        </p>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header Banner */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Briefcase className="text-primary-glow" size={30} /> Job Application Tracker
          </h1>
          <p className="page-subtitle">
            Manage your opportunities, interviews, and offers in one organized dashboard
          </p>
        </div>
        <button className="btn btn-primary glow-btn" onClick={() => setModal("new")}>
          <Plus size={16} /> Add Application
        </button>
      </div>

      {toast && (
        <div className="alert alert-success" style={{ maxWidth: 420 }}>
          <Check size={16} /> {toast}
        </div>
      )}

      {/* Stats Summary Cards */}
      <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", marginBottom: "1.75rem" }}>
        <div className="card" style={{ borderLeft: "4px solid #6366f1" }}>
          <span style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--foreground)" }}>{apps.length}</span>
          <p style={{ fontSize: "0.82rem", color: "var(--muted-fg)", fontWeight: 600, marginTop: "0.2rem" }}>Total Tracked</p>
        </div>
        <div className="card" style={{ borderLeft: "4px solid #f59e0b" }}>
          <span style={{ fontSize: "1.75rem", fontWeight: 800, color: "#f59e0b" }}>{counts.INTERVIEW_SCHEDULED || 0}</span>
          <p style={{ fontSize: "0.82rem", color: "var(--muted-fg)", fontWeight: 600, marginTop: "0.2rem" }}>Interviews</p>
        </div>
        <div className="card" style={{ borderLeft: "4px solid #10b981" }}>
          <span style={{ fontSize: "1.75rem", fontWeight: 800, color: "#10b981" }}>{counts.OFFERED || 0}</span>
          <p style={{ fontSize: "0.82rem", color: "var(--muted-fg)", fontWeight: 600, marginTop: "0.2rem" }}>Offers Received</p>
        </div>
        <div className="card" style={{ borderLeft: "4px solid #f43f5e" }}>
          <span style={{ fontSize: "1.75rem", fontWeight: 800, color: "#f43f5e" }}>{counts.REJECTED || 0}</span>
          <p style={{ fontSize: "0.82rem", color: "var(--muted-fg)", fontWeight: 600, marginTop: "0.2rem" }}>Archived / Rejected</p>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="card" style={{ padding: "0.9rem 1.25rem", marginBottom: "1.25rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
          {["ALL", ...STATUSES].map((f) => (
            <button
              key={f}
              className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-outline"}`}
              onClick={() => setFilter(f)}
              style={{ borderRadius: "var(--radius-full)" }}
            >
              {f === "ALL" ? "All" : f.replace("_", " ")} {f !== "ALL" && `(${counts[f] || 0})`}
            </button>
          ))}
        </div>

        <div style={{ position: "relative", minWidth: 240 }}>
          <input
            style={{ paddingLeft: "2.2rem", paddingRight: "0.8rem", paddingBottom: "0.45rem", paddingTop: "0.45rem", fontSize: "0.85rem" }}
            placeholder="Search company or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search size={15} color="var(--muted-fg)" style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)" }} />
        </div>
      </div>

      {/* Table Content */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "4rem 2rem" }}>
          <div className="brand-icon-wrapper" style={{ margin: "0 auto 1rem", width: 50, height: 50 }}>
            <Briefcase size={24} />
          </div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.4rem" }}>No applications found</h3>
          <p style={{ fontSize: "0.85rem", color: "var(--muted-fg)", marginBottom: "1.25rem" }}>
            Add an application to start monitoring your interview pipeline.
          </p>
          <button className="btn btn-primary btn-sm glow-btn" onClick={() => setModal("new")}>
            <Plus size={14} /> Add Application
          </button>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="app-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Role</th>
                <th>Status</th>
                <th>Applied Date</th>
                <th>Salary</th>
                <th>Contact</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <tr key={app._id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <Building2 size={16} color="var(--muted-fg)" />
                      <strong>{app.companyName}</strong>
                    </div>
                  </td>
                  <td>{app.jobRole}</td>
                  <td>
                    <span className={`badge ${STATUS_CONFIG[app.status]?.badgeClass || "badge-applied"}`}>
                      {STATUS_CONFIG[app.status]?.label || app.status}
                    </span>
                  </td>
                  <td>{new Date(app.appliedDate).toLocaleDateString()}</td>
                  <td>{app.salary ? `₹${Number(app.salary).toLocaleString()}` : "—"}</td>
                  <td>{app.contactName || "—"}</td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.4rem" }}>
                      <button
                        className="theme-toggle-btn"
                        style={{ width: 30, height: 30 }}
                        onClick={() => setModal(app)}
                        title="Edit Application"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        className="theme-toggle-btn"
                        style={{ width: 30, height: 30, color: "var(--accent-rose)" }}
                        onClick={() => handleDelete(app._id)}
                        title="Delete Application"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <AppModal
          initial={typeof modal === "object" ? modal : null}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
