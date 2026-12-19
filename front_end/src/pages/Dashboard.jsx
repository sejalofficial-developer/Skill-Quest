import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import "./Dashboard.css";

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get("/analytics")
      .then((res) => {
        if (!active) return;
        setAnalytics(res.data);
        if (res.data?.summary?.email) {
          localStorage.setItem("userEmail", res.data.summary.email);
        }
        if (res.data?.summary?.name) {
          localStorage.setItem("userName", res.data.summary.name);
        }
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Failed to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const summary = analytics?.summary;
  const displayName = summary?.name || localStorage.getItem("userName") || "Coder";
  const recent = analytics?.recentSubmissions?.slice(0, 5) || [];

  return (
    <div className="dashboard-view">
      <header className="navbar">
        <div>
          <h3>Welcome back, {displayName}</h3>
          <p>{summary?.email || localStorage.getItem("userEmail") || "SkillQuest Platform"}</p>
        </div>
        <div className="navbar-actions">
          <Link to="/challenges" className="primary-btn">
            Solve Challenges
          </Link>
          <Link to="/editor" className="secondary-btn">
            Open Editor
          </Link>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <section className="cards" aria-label="Platform summary">
        <div className="card">
          <h4>Total Points</h4>
          <p>{loading ? "..." : summary?.totalPoints ?? 0}</p>
        </div>

        <div className="card">
          <h4>Leaderboard Rank</h4>
          <p>{loading ? "..." : `#${summary?.rank ?? "-"}`}</p>
        </div>

        <div className="card">
          <h4>Challenges Solved</h4>
          <p>
            {loading
              ? "..."
              : `${summary?.solvedChallenges ?? 0}/${summary?.totalChallenges ?? 0}`}
          </p>
        </div>

        <div className="card">
          <h4>Avg MCQ Accuracy</h4>
          <p>{loading ? "..." : `${summary?.avgQuizScore ?? 0}%`}</p>
        </div>
      </section>

      <section className="feature-grid">
        <Link to="/challenges" className="feature-tile">
          <h3>Coding Challenges</h3>
          <p>Easy, Medium &amp; Hard algorithmic problems with instant test cases.</p>
        </Link>
        <Link to="/editor" className="feature-tile">
          <h3>Online Code Editor</h3>
          <p>Sandboxed JavaScript playground with live console output.</p>
        </Link>
        <Link to="/quiz" className="feature-tile">
          <h3>Programming MCQ Tests</h3>
          <p>Server-graded quizzes with explanations and point rewards.</p>
        </Link>
        <Link to="/leaderboard" className="feature-tile">
          <h3>Leaderboard</h3>
          <p>Compete with peers and climb the global SkillQuest rankings.</p>
        </Link>
      </section>

      <section className="recent-card">
        <div className="recent-head">
          <h4>Recent Activity</h4>
          <Link to="/analytics">View Full Analytics &rarr;</Link>
        </div>

        {loading ? (
          <p className="muted-note">Loading recent activity...</p>
        ) : recent.length === 0 ? (
          <p className="muted-note">
            No attempts yet. Start a coding challenge or MCQ test to track your progress!
          </p>
        ) : (
          <ul className="activity-list">
            {recent.map((item) => (
              <li key={item.id} className="activity-item">
                <div>
                  <strong>{item.title}</strong>
                  <span>
                    {item.type === "challenge" ? "Challenge" : "MCQ Test"} &middot; {item.difficulty}
                  </span>
                </div>
                <div className="activity-meta">
                  <span className="badge badge-points">+{item.pointsAwarded} pts</span>
                  <span className={`badge ${item.passed ? "badge-easy" : "badge-hard"}`}>
                    {item.scorePercent}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
