import { useEffect, useState } from "react";
import api from "../api/client";
import "./Leaderboard.css";

const Leaderboard = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/leaderboard")
      .then((res) => {
        if (active) setEntries(res.data.leaderboard || []);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Failed to load leaderboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const topThree = entries.slice(0, 3);

  return (
    <div className="leaderboard-page">
      <div className="page-header">
        <div>
          <h1>Leaderboard</h1>
          <p>Rankings based on total points earned from coding challenges and MCQ tests.</p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading rankings...</div>
      ) : entries.length === 0 ? (
        <div className="empty-state">No players ranked yet. Solve a challenge to take #1!</div>
      ) : (
        <>
          {topThree.length > 0 && (
            <div className="podium-grid">
              {topThree.map((player) => (
                <div
                  key={player.id}
                  className={`podium-card rank-${player.rank}${player.isCurrentUser ? " is-me" : ""}`}
                >
                  <span className="podium-rank">#{player.rank}</span>
                  <h3>{player.name}</h3>
                  <p className="podium-email">{player.emailMasked}</p>
                  <p className="podium-points">{player.totalPoints} pts</p>
                  <span className="podium-sub">
                    {player.solvedCount} solved &middot; {player.accuracy}% avg
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="table-card">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Learner</th>
                  <th>Challenges Solved</th>
                  <th>Attempts</th>
                  <th>Avg Score</th>
                  <th>Total Points</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((player) => (
                  <tr key={player.id} className={player.isCurrentUser ? "current-user-row" : ""}>
                    <td className="rank-cell">#{player.rank}</td>
                    <td>
                      <div className="learner-cell">
                        <strong>
                          {player.name} {player.isCurrentUser && <span className="you-tag">You</span>}
                        </strong>
                        <span>{player.emailMasked}</span>
                      </div>
                    </td>
                    <td>{player.solvedCount}</td>
                    <td>{player.totalAttempts}</td>
                    <td>{player.accuracy}%</td>
                    <td className="points-cell">{player.totalPoints} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Leaderboard;
