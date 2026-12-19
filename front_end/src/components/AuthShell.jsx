import { Link } from "react-router-dom";
import "./AuthShell.css";

const AuthShell = ({ mode, title, subtitle, children }) => {
  return (
    <div className="auth-shell">
      <div className="auth-glow auth-glow-1" aria-hidden="true"></div>
      <div className="auth-glow auth-glow-2" aria-hidden="true"></div>

      <section className="auth-showcase" aria-hidden="true">
        <div className="brand-row">
          <div className="brand-logo">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="8 6 2 12 8 18" />
              <polyline points="16 6 22 12 16 18" />
              <line x1="14" y1="4" x2="10" y2="20" />
            </svg>
          </div>
          <span className="brand-name">SkillQuest</span>
        </div>

        <h2 className="showcase-headline">
          Master code through <span>real practice.</span>
        </h2>
        <p className="showcase-copy">
          Solve algorithmic challenges across Easy, Medium, and Hard tiers, run JavaScript in an
          isolated sandbox, and benchmark yourself on the global leaderboard.
        </p>

        <div className="showcase-stats">
          <div className="stat-item">
            <strong>Easy–Hard</strong>
            <span>Tiered Problems</span>
          </div>
          <div className="stat-item">
            <strong>Live Sandbox</strong>
            <span>Web Worker Runner</span>
          </div>
          <div className="stat-item">
            <strong>Analytics</strong>
            <span>Rank &amp; Accuracy</span>
          </div>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <div className="mobile-brand">
            <div className="brand-logo small">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="8 6 2 12 8 18" />
                <polyline points="16 6 22 12 16 18" />
                <line x1="14" y1="4" x2="10" y2="20" />
              </svg>
            </div>
            <span className="brand-name">SkillQuest</span>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <Link
              to="/"
              role="tab"
              aria-selected={mode === "login"}
              className={`auth-tab${mode === "login" ? " active" : ""}`}
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              role="tab"
              aria-selected={mode === "signup"}
              className={`auth-tab${mode === "signup" ? " active" : ""}`}
            >
              Create Account
            </Link>
          </div>

          <div className="auth-heading">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          {children}
        </div>
      </section>
    </div>
  );
};

export default AuthShell;
