import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <h3 className="footer-logo">Elevate<span className="brand-accent">IQ</span></h3>
          <p className="footer-tagline">A focused career development workspace for students and early-career professionals.</p>
          <div style={{ marginTop: "1rem", fontSize: "0.82rem", color: "var(--muted-fg)" }}>Build your profile, strengthen your skills, and track your next opportunity.</div>
        </div>
        <div className="footer-links">
          <h4>Career Tools</h4>
          <Link to="/resume">Resume Builder</Link>
          <Link to="/quiz">Skill Assessment</Link>
          <Link to="/applications">Job Application Tracker</Link>
        </div>
        <div className="footer-links">
          <h4>Your Account</h4>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/profile">Profile & Onboarding</Link>
          <Link to="/login">Sign In</Link>
          <Link to="/register">Create Account</Link>
        </div>
      </div>
      <div className="footer-bottom"><p>© 2026 ElevateIQ. Built for learning and career growth.</p></div>
    </footer>
  );
}
