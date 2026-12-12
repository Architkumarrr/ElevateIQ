import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Briefcase, Brain, ChevronDown, FileText, LayoutDashboard, LogOut, Menu, Moon, Sparkles, Sun, Target, TrendingUp, UserRound, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const links = [
  { label: "Career Fit", href: "/dashboard#career-fit", icon: TrendingUp },
  { label: "Skill Assessment", href: "/quiz", icon: Brain },
  { label: "Skill Plan", href: "/skill-plan", icon: Target },
  { label: "Resume Builder", href: "/resume", icon: FileText },
  { label: "Job Tracker", href: "/applications", icon: Briefcase },
  { label: "Learning", href: "/learning-resources", icon: BookOpen },
];

export default function Header() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const careerFitActive = location.pathname === "/dashboard" && location.hash === "#career-fit";
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const onOutsideClick = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="header-brand">
          <div className="brand-icon-wrapper"><Sparkles size={20} className="brand-sparkle" /></div>
          <span className="brand-text">Elevate<span className="brand-accent">IQ</span></span>
        </Link>
        <nav className="desktop-nav">
          {user && <Link to="/dashboard" onClick={() => setUserMenuOpen(false)} className={`nav-link ${location.pathname === "/dashboard" && !careerFitActive ? "active" : ""}`}><LayoutDashboard size={16} /><span>Dashboard</span></Link>}
          {user && links.map(({ label, href, icon: Icon }) => {
            const active = href === "/dashboard#career-fit" ? careerFitActive : location.pathname === href;
            return <Link key={href} to={href} title={label} aria-label={label} onClick={() => setUserMenuOpen(false)} className={`nav-link ${active ? "active" : ""}`}><Icon size={16} /><span>{label}</span></Link>;
          })}
        </nav>
        <div className="header-actions">
          <button className="theme-toggle-btn" onClick={toggleTheme} aria-label="Toggle dark/light mode" title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}>{theme === "light" ? <Moon size={18} /> : <Sun size={18} />}</button>
          {user ? (
            <div className="user-dropdown-wrapper" ref={userMenuRef}>
              <button className="user-profile-btn" onClick={() => setUserMenuOpen(!userMenuOpen)} aria-expanded={userMenuOpen}>
                <div className="user-avatar">{user.name?.charAt(0).toUpperCase() || <UserRound size={16} />}</div>
                <div className="user-profile-meta hide-mobile"><span className="user-name">{user.name}</span><span className="user-role-tag">ElevateIQ Member</span></div>
                <ChevronDown size={14} />
              </button>
              {userMenuOpen && <div className="dropdown-panel user-menu" style={{ width: 230 }}>
                <div className="user-menu-header"><p className="user-menu-name">{user.name}</p><p className="user-menu-email">{user.email}</p></div>
                <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="dropdown-panel-item"><UserRound size={15} /> Edit Profile</Link>
                <button onClick={handleLogout} className="dropdown-panel-item" style={{ width: "100%", background: "none", border: 0, cursor: "pointer", color: "var(--accent-rose)" }}><LogOut size={15} /> Sign Out</button>
              </div>}
            </div>
          ) : <div className="auth-buttons-group"><Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link><Link to="/register" className="btn btn-outline btn-sm">Register</Link></div>}
          <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle mobile navigation">{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
      {menuOpen && <div className="mobile-nav-drawer"><div className="mobile-nav-links">
        {user && <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="mobile-nav-item"><LayoutDashboard size={18} /><span>Dashboard</span></Link>}
        {user && links.map(({ label, href, icon: Icon }) => <Link key={href} to={href} onClick={() => setMenuOpen(false)} className="mobile-nav-item"><Icon size={18} /><span>{label}</span></Link>)}
        {user ? <div className="mobile-auth-actions"><Link to="/profile" onClick={() => setMenuOpen(false)} className="btn btn-outline w-full">Update Profile</Link><button onClick={handleLogout} className="btn btn-danger w-full"><LogOut size={16} /> Sign Out</button></div> : <div className="mobile-auth-actions"><Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-outline w-full">Sign In</Link><Link to="/register" onClick={() => setMenuOpen(false)} className="btn btn-primary w-full">Get Started</Link></div>}
      </div></div>}
    </header>
  );
}
