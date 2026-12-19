import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import "./Quiz.css";

const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];

const Quiz = () => {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mode, setMode] = useState("setup"); // setup | active | result
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const params = {};
    if (category !== "All") params.category = category;
    if (difficulty !== "All") params.difficulty = difficulty;

    api
      .get("/quiz/questions", { params })
      .then((res) => {
        if (!active) return;
        setQuestions(res.data.questions || []);
        setCategories(res.data.categories || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load MCQ questions.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, difficulty]);

  const handleStart = () => {
    setAnswers({});
    setCurrent(0);
    setResult(null);
    setMode("active");
  };

  const handleSelectOption = (option) => {
    const q = questions[current];
    if (!q) return;
    setAnswers((prev) => ({ ...prev, [q.id]: option }));
  };

  const handleSubmitQuiz = async () => {
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        category,
        difficulty: difficulty === "All" ? "Mixed" : difficulty,
        answers: questions.map((q) => ({
          questionId: q.id,
          selectedOption: answers[q.id] || "",
        })),
      };
      const res = await api.post("/quiz/submit", payload);
      setResult(res.data.result);
      setMode("result");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  const activeQuestion = questions[current];
  const answeredCount = Object.keys(answers).length;
  const progressPercent =
    questions.length > 0 ? Math.round(((current + 1) / questions.length) * 100) : 0;

  return (
    <div className="quiz-page">
      <div className="page-header">
        <div>
          <h1>Programming MCQ Tests</h1>
          <p>Server-graded assessments across JavaScript, HTML &amp; CSS, React, and Data Structures.</p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {mode === "setup" && (
        <div className="quiz-setup-card">
          <h2>Configure Your Test</h2>

          <div className="setup-grid">
            <label className="setup-field">
              <span>Topic / Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="All">All Topics</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="setup-field">
              <span>Difficulty Level</span>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="setup-summary">
            {loading ? (
              <span>Checking available questions...</span>
            ) : (
              <span>
                <strong>{questions.length}</strong> question{questions.length === 1 ? "" : "s"} ready
              </span>
            )}
          </div>

          <button
            type="button"
            className="primary-btn"
            onClick={handleStart}
            disabled={loading || questions.length === 0}
          >
            Start Assessment
          </button>
        </div>
      )}

      {mode === "active" && activeQuestion && (
        <div className="quiz-active-card">
          <div className="quiz-meta-row">
            <span>
              Question {current + 1} of {questions.length}
            </span>
            <div className="quiz-badges">
              <span className={`badge badge-${activeQuestion.difficulty.toLowerCase()}`}>
                {activeQuestion.difficulty}
              </span>
              <span className="badge badge-category">{activeQuestion.category}</span>
              <span className="badge badge-points">+{activeQuestion.points} pts</span>
            </div>
          </div>

          <div className="quiz-progress-track">
            <div className="quiz-progress-fill" style={{ width: `${progressPercent}%` }}></div>
          </div>

          <h2 className="quiz-question-text">{activeQuestion.question}</h2>

          <div className="options">
            {activeQuestion.options.map((option) => {
              const selected = answers[activeQuestion.id] === option;
              return (
                <button
                  type="button"
                  key={option}
                  className={`option-btn${selected ? " selected" : ""}`}
                  onClick={() => handleSelectOption(option)}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <div className="quiz-nav-row">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setCurrent((prev) => Math.max(0, prev - 1))}
              disabled={current === 0}
            >
              Previous
            </button>

            <span className="answered-count">
              {answeredCount}/{questions.length} answered
            </span>

            {current + 1 < questions.length ? (
              <button
                type="button"
                className="primary-btn"
                onClick={() => setCurrent((prev) => prev + 1)}
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                className="primary-btn"
                onClick={handleSubmitQuiz}
                disabled={submitting}
              >
                {submitting ? "Grading..." : "Submit Test"}
              </button>
            )}
          </div>
        </div>
      )}

      {mode === "result" && result && (
        <div className="quiz-result-wrap">
          <div className="result-summary-card">
            <h2>{result.passed ? "Assessment Passed!" : "Assessment Completed"}</h2>
            <p className="result-score-big">{result.scorePercent}%</p>
            <p className="result-details">
              {result.correctCount} / {result.totalCount} correct &middot; +{result.pointsAwarded} pts
              earned
            </p>
            <div className="result-actions">
              <button type="button" className="secondary-btn" onClick={() => setMode("setup")}>
                Take Another Test
              </button>
              <Link to="/analytics" className="primary-btn">
                View Analytics
              </Link>
              <Link to="/leaderboard" className="secondary-btn">
                Leaderboard
              </Link>
            </div>
          </div>

          <div className="review-list">
            <h3>Detailed Answer Review</h3>
            {result.review.map((item, idx) => (
              <div
                key={item.questionId}
                className={`review-card ${item.isCorrect ? "correct" : "wrong"}`}
              >
                <div className="review-head">
                  <span>
                    Q{idx + 1}. {item.question}
                  </span>
                  <strong>{item.isCorrect ? `+${item.points} pts` : "Incorrect"}</strong>
                </div>
                <p>
                  <strong>Your Answer:</strong> {item.selectedOption || "Not answered"}
                </p>
                {!item.isCorrect && (
                  <p>
                    <strong>Correct Answer:</strong> {item.correctAnswer}
                  </p>
                )}
                {item.explanation && <p className="review-exp">{item.explanation}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Quiz;
