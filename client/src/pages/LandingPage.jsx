import { Link } from "react-router-dom";
import { ArrowRight, Brain, Briefcase, CheckCircle, ChevronDown, ChevronUp, FileText, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { useState } from "react";

const features = [
  { icon: UserRound, title: "Profile & Onboarding", desc: "Keep personal details, education, skills and career interests together.", tag: "Your Profile", link: "/profile" },
  { icon: FileText, title: "Resume Builder", desc: "Write and edit your resume, preview it, save it and export a PDF.", tag: "Create & Export", link: "/resume" },
  { icon: Brain, title: "Skill Assessment", desc: "Practice topic based MCQs, review your score and track past attempts.", tag: "Learn & Improve", link: "/quiz" },
  { icon: Briefcase, title: "Job Application Tracker", desc: "Organize opportunities and update each application as it progresses.", tag: "Stay Organized", link: "/applications" },
];

const faqs = [
  { q: "How do I get started?", a: "Create an account, sign in, and complete your profile. Then use the dashboard to open your resume, skill assessment, or job tracker." },
  { q: "Where is my information saved?", a: "Your account and career records are stored in MongoDB and loaded through authenticated APIs." },
  { q: "Can I track my progress?", a: "The dashboard summarizes your saved resume, applications, profile completion and completed skill assessments." },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(null);
  return <div className="landing-page-root">
    <section className="landing-hero">
      <div className="hero-pill-badge"><Sparkles size={14} className="brand-sparkle" /><span>Your focused career development workspace</span></div>
      <h1 className="hero-heading">Build Your Career with <br /><span className="gradient-text">ElevateIQ</span></h1>
      <p className="hero-subtext">Manage your profile, create a polished resume, assess your technical skills and keep job applications on track.</p>
      <div className="hero-cta-group"><Link to="/register" className="btn btn-primary btn-lg glow-btn"><span>Create Your Account</span><ArrowRight size={18} /></Link><Link to="/login" className="btn btn-outline btn-lg">Sign In</Link></div>
      <div className="hero-stats-banner"><div className="hero-stat-item"><h3><ShieldCheck size={24} /></h3><p>Secure JWT Sign In</p></div><div className="hero-stat-item"><h3><FileText size={24} /></h3><p>Resume Workspace</p></div><div className="hero-stat-item"><h3><Brain size={24} /></h3><p>Skill Assessments</p></div><div className="hero-stat-item"><h3><Briefcase size={24} /></h3><p>Application Tracking</p></div></div>
    </section>
    <section className="section bg-muted"><div style={{ maxWidth: 1240, margin: "0 auto" }}><h2 className="section-title">Everything You Need to Stay on Track</h2><p className="section-desc">A clear set of tools for your profile, preparation and job search.</p><div className="cards-grid cards-grid-3">{features.map(({ icon: Icon, title, desc, tag, link }) => <Link to={link} key={link} className="card hover-scale" style={{ display: "flex", flexDirection: "column", textDecoration: "none" }}><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}><div className="brand-icon-wrapper" style={{ width: 44, height: 44 }}><Icon size={22} /></div><span className="growth-badge">{tag}</span></div><h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.5rem", color: "var(--foreground)" }}>{title}</h3><p style={{ fontSize: "0.88rem", color: "var(--muted-fg)", lineHeight: 1.5, flex: 1 }}>{desc}</p><div style={{ display: "flex", alignItems: "center", gap: "0.3rem", marginTop: "1.25rem", fontSize: "0.85rem", fontWeight: 600, color: "var(--primary)" }}><span>Open Module</span><ArrowRight size={14} /></div></Link>)}</div></div></section>
    <section className="section"><h2 className="section-title">How ElevateIQ Works</h2><p className="section-desc">Start with your account, then build momentum one step at a time.</p><div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>{[{ n: "01", title: "Create Your Profile", text: "Add your education, skills and career interests." }, { n: "02", title: "Build Your Resume", text: "Edit your resume and preview every change." }, { n: "03", title: "Practice Your Skills", text: "Take an assessment and review your results." }, { n: "04", title: "Track Applications", text: "Keep your job search activity organized." }].map((item) => <div key={item.n} className="card" style={{ borderTop: "3px solid var(--primary)" }}><div style={{ fontSize: "1.7rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.5rem" }}>{item.n}</div><h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "0.4rem" }}>{item.title}</h3><p style={{ fontSize: "0.85rem", color: "var(--muted-fg)" }}>{item.text}</p></div>)}</div></section>
    <section className="section bg-muted"><div style={{ maxWidth: 840, margin: "0 auto" }}><h2 className="section-title">Frequently Asked Questions</h2><p className="section-desc">A few notes about your ElevateIQ workspace.</p><div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>{faqs.map((faq, index) => <button key={faq.q} type="button" className="card" style={{ padding: "1.2rem 1.4rem", cursor: "pointer", textAlign: "left", color: "var(--foreground)" }} onClick={() => setOpenFaq(openFaq === index ? null : index)}><div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}><strong>{faq.q}</strong>{openFaq === index ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</div>{openFaq === index && <p style={{ color: "var(--muted-fg)", marginTop: "0.75rem", fontSize: "0.9rem" }}>{faq.a}</p>}</button>)}</div><div style={{ textAlign: "center", marginTop: "1.5rem" }}><Link to="/register" className="btn btn-primary glow-btn"><CheckCircle size={16} /> Get Started</Link></div></div></section>
  </div>;
}
