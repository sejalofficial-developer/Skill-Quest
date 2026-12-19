import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import "./Challenges.css";

const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];

const Challenges = () => {
  const [challenges, setChallenges] = useState([]);
  const [categories, setCategories] = useState([]);
  const [difficulty, setDifficulty] = useState("All");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState({ loading: true, error: "" });

  useEffect(() => {
    let active = true;

    const params = {};
    if (difficulty !== "All") params.difficulty = difficulty;
    if (category !== "All") params.category = category;
    if (search.trim()) params.search = search.trim();

    api
      .get("/challenges", { params })
      .then((res) => {
        if (!active) return;
        setChallenges(res.data.challenges || []);
        setCategories(res.data.categories || []);
        setStatus({ loading: false, error: "" });
      })
      .catch((err) => {
        if (!active) return;
        setStatus({
          loading: false,
          error: err.response?.data?.message || "Failed to load coding challenges.",
        });
      });

    return () => {
      active = false;
    };
  }, [difficulty, category, search]);

  const handleDifficultyChange = (level) => {
    setStatus({ loading: true, error: "" });
    setDifficulty(level);
  };

  const handleCategoryChange = (value) => {
    setStatus({ loading: true, error: "" });
    setCategory(value);
  };

  const handleSearchChange = (value) => {
    setStatus({ loading: true, error: "" });
    setSearch(value);
  };

  const solvedCount = challenges.filter((c) => c.solved).length;

  return (
    <div className="challenges-page">
      <div className="page-header">
        <div>
          <h1>Coding Challenges</h1>
          <p>
            Solve problems by difficulty, run tests in the browser sandbox, and earn leaderboard points.
          </p>
        </div>
        <div className="challenges-summary-pill">
          {solvedCount} / {challenges.length} solved in view
        </div>
      </div>

      <div className="filters-bar">
        <div className="difficulty-tabs" role="group" aria-label="Filter by difficulty">
          {DIFFICULTIES.map((level) => (
            <button
              type="button"
              key={level}
              className={`filter-tab${difficulty === level ? " active" : ""}`}
              onClick={() => handleDifficultyChange(level)}
            >
              {level}
            </button>
          ))}
        </div>

        <div className="filter-inputs">
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <input
            type="search"
            placeholder="Search challenge..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            aria-label="Search challenges"
          />
        </div>
      </div>

      {status.error && <div className="error-banner">{status.error}</div>}

      {status.loading ? (
        <div className="empty-state">Loading challenges...</div>
      ) : challenges.length === 0 ? (
        <div className="empty-state">No challenges match your current filters.</div>
      ) : (
        <div className="challenge-grid">
          {challenges.map((challenge) => (
            <article className="challenge-card" key={challenge.slug}>
              <div className="challenge-card-top">
                <span className={`badge badge-${challenge.difficulty.toLowerCase()}`}>
                  {challenge.difficulty}
                </span>
                <span className="badge badge-category">{challenge.category}</span>
                {challenge.solved && <span className="badge badge-solved">Solved</span>}
              </div>

              <h3>{challenge.title}</h3>
              <p className="challenge-desc">{challenge.description}</p>

              <div className="challenge-card-footer">
                <span className="badge badge-points">+{challenge.points} pts</span>
                <Link to={`/challenges/${challenge.slug}`} className="primary-btn solve-btn">
                  {challenge.solved ? "Practice Again" : "Solve Challenge"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Challenges;
