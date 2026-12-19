import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import "./Analytics.css";

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/analytics")
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Failed to load performance analytics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <div className="empty-state">Loading analytics...</div>;
  if (error) return <div className="error-banner">{error}</div>;
  if (!data) return null;

  const { summary, difficultyBreakdown, categoryPerformance, dailyActivity, recentSubmissions } = data;
  const maxDailySubs = Math.max(1, ...dailyActivity.map((d) => d.submissions));

  return (
    <div className="analytics-page">
      <div className="page-header">
        <div>
          <h1>Performance Analytics</h1>
          <p>Track your progress across difficulties, topics, quizzes, and daily practice.</p>
        </div>
        <Link to="/challenges" className="primary-btn">
          Solve Next Challenge
        </Link>
      </div>

      <section className="analytics-kpis">
        <div className="kpi-card">
          <span>Total Points</span>
          <strong>{summary.totalPoints}</strong>
        </div>
        <div className="kpi-card">
          <span>Global Rank</span>
          <strong>
            #{summary.rank} <small>/ {summary.totalUsers}</small>
          </strong>
        </div>
        <div className="kpi-card">
          <span>Challenges Solved</span>
          <strong>
            {summary.solvedChallenges} <small>/ {summary.totalChallenges}</small>
          </strong>
        </div>
        <div className="kpi-card">
          <span>Avg MCQ Accuracy</span>
          <strong>{summary.avgQuizScore}%</strong>
        </div>
        <div className="kpi-card">
          <span>Challenge Pass Rate</span>
          <strong>{summary.challengePassRate}%</strong>
        </div>
      </section>

      <div className="analytics-grid">
        <section className="panel-card">
          <h2>Difficulty Breakdown</h2>
          <div className="difficulty-bars">
            {difficultyBreakdown.map((item) => (
              <div className="diff-row" key={item.difficulty}>
                <div className="diff-label">
                  <span className={`badge badge-${item.difficulty.toLowerCase()}`}>
                    {item.difficulty}
                  </span>
                  <span>
                    {item.solved} / {item.total} ({item.percent}%)
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className={`bar-fill bar-${item.difficulty.toLowerCase()}`}
                    style={{ width: `${item.percent}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel-card">
          <h2>Last 7 Days Activity</h2>
          <div className="activity-chart" role="img" aria-label="Submissions over last 7 days">
            {dailyActivity.map((day) => {
              const heightPct = day.submissions > 0 ? Math.max(12, Math.round((day.submissions / maxDailySubs) * 100)) : 4;
              return (
                <div className="chart-col" key={day.date}>
                  <span className="chart-val">{day.submissions}</span>
                  <div className="chart-bar-wrap">
                    <div
                      className={`chart-bar${day.submissions === 0 ? " empty" : ""}`}
                      style={{ height: `${heightPct}%` }}
                      title={`${day.date}: ${day.submissions} submissions, ${day.points} pts`}
                    ></div>
                  </div>
                  <span className="chart-day">{day.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="panel-card">
        <h2>Performance by Topic</h2>
        {categoryPerformance.length === 0 ? (
          <p className="muted-text">Complete a challenge or MCQ test to unlock topic insights.</p>
        ) : (
          <div className="topic-grid">
            {categoryPerformance.map((topic) => (
              <div className="topic-card" key={topic.category}>
                <div className="topic-head">
                  <strong>{topic.category}</strong>
                  <span>{topic.avgScore}% avg</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill bar-topic" style={{ width: `${topic.avgScore}%` }}></div>
                </div>
                <small>
                  {topic.passed}/{topic.attempts} passed attempts
                </small>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="panel-card">
        <h2>Recent Submissions</h2>
        {recentSubmissions.length === 0 ? (
          <p className="muted-text">No submissions yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="submissions-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Difficulty</th>
                  <th>Score</th>
                  <th>Points</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentSubmissions.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      {sub.type === "challenge" && sub.challengeSlug ? (
                        <Link to={`/challenges/${sub.challengeSlug}`} className="table-link">
                          {sub.title}
                        </Link>
                      ) : (
                        sub.title
                      )}
                    </td>
                    <td>{sub.type === "challenge" ? "Challenge" : "MCQ Test"}</td>
                    <td>
                      <span className={`badge badge-${(sub.difficulty || "Mixed").toLowerCase()}`}>
                        {sub.difficulty}
                      </span>
                    </td>
                    <td>
                      {sub.passedCount}/{sub.totalCount} ({sub.scorePercent}%)
                    </td>
                    <td>+{sub.pointsAwarded}</td>
                    <td>
                      <span className={`status-pill ${sub.passed ? "pass" : "fail"}`}>
                        {sub.passed ? "Passed" : "Needs Work"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Analytics;
