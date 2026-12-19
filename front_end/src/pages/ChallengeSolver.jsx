import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/client";
import CodeEditor from "../components/CodeEditor";
import { runChallengeTests } from "../utils/codeRunner";
import "./ChallengeSolver.css";

const ChallengeSolver = () => {
  const { slug } = useParams();

  const [challenge, setChallenge] = useState(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runOutput, setRunOutput] = useState(null);
  const [submitBanner, setSubmitBanner] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setRunOutput(null);
    setSubmitBanner(null);

    api
      .get(`/challenges/${slug}`)
      .then((res) => {
        if (!active) return;
        setChallenge(res.data.challenge);
        setCode(res.data.challenge.starterCode || "");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Challenge not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const executeTests = async () => {
    if (!challenge) return null;
    setRunning(true);
    setSubmitBanner(null);
    const output = await runChallengeTests(code, challenge.functionName, challenge.testCases);
    setRunOutput(output);
    setRunning(false);
    return output;
  };

  const handleSubmit = async () => {
    if (!challenge) return;
    setSubmitting(true);
    setSubmitBanner(null);

    try {
      const output = await executeTests();
      if (!output) return;

      const res = await api.post(`/challenges/${challenge.slug}/submit`, {
        passedTests: output.passedCount,
        runtimeMs: output.runtimeMs,
        code,
      });

      const passedAll = res.data.submission?.passed;
      setSubmitBanner({
        type: passedAll ? "success" : "error",
        text: res.data.message,
      });

      if (passedAll) {
        setChallenge((prev) => (prev ? { ...prev, solved: true } : prev));
      }
    } catch (err) {
      setSubmitBanner({
        type: "error",
        text: err.response?.data?.message || "Failed to submit solution.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (challenge) {
      setCode(challenge.starterCode);
      setRunOutput(null);
      setSubmitBanner(null);
    }
  };

  if (loading) {
    return <div className="empty-state">Loading challenge workspace...</div>;
  }

  if (error || !challenge) {
    return (
      <div className="empty-state">
        <p>{error || "Challenge not found."}</p>
        <Link to="/challenges" className="primary-btn" style={{ marginTop: 14 }}>
          Back to Challenges
        </Link>
      </div>
    );
  }

  return (
    <div className="solver-page">
      <div className="solver-topbar">
        <Link to="/challenges" className="back-link">
          &larr; All Challenges
        </Link>
        <div className="solver-badges">
          <span className={`badge badge-${challenge.difficulty.toLowerCase()}`}>
            {challenge.difficulty}
          </span>
          <span className="badge badge-category">{challenge.category}</span>
          <span className="badge badge-points">+{challenge.points} pts</span>
          {challenge.solved && <span className="badge badge-solved">Solved</span>}
        </div>
      </div>

      {submitBanner && (
        <div className={submitBanner.type === "success" ? "success-banner" : "error-banner"}>
          {submitBanner.text}
        </div>
      )}

      <div className="solver-grid">
        <section className="problem-pane">
          <h1>{challenge.title}</h1>
          <p className="problem-description">{challenge.description}</p>

          {challenge.examples?.length > 0 && (
            <div className="problem-section">
              <h3>Examples</h3>
              {challenge.examples.map((ex, i) => (
                <div className="example-box" key={i}>
                  <div>
                    <strong>Input:</strong> <code>{ex.input}</code>
                  </div>
                  <div>
                    <strong>Output:</strong> <code>{ex.output}</code>
                  </div>
                  {ex.explanation && (
                    <div className="example-exp">
                      <strong>Explanation:</strong> {ex.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {challenge.constraints?.length > 0 && (
            <div className="problem-section">
              <h3>Constraints</h3>
              <ul className="constraints-list">
                {challenge.constraints.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="problem-section">
            <h3>Signature</h3>
            <p className="signature-note">
              Keep the function named <code>{challenge.functionName}</code>. Code runs safely inside a
              browser Web Worker sandbox (2s timeout).
            </p>
          </div>
        </section>

        <section className="editor-pane">
          <div className="editor-toolbar">
            <span className="lang-pill">JavaScript</span>
            <div className="toolbar-actions">
              <button type="button" className="reset-btn" onClick={handleReset} disabled={running || submitting}>
                Reset
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={executeTests}
                disabled={running || submitting}
              >
                {running ? "Running..." : "Run Tests"}
              </button>
              <button
                type="button"
                className="primary-btn"
                onClick={handleSubmit}
                disabled={running || submitting}
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>

          <CodeEditor value={code} onChange={setCode} onRun={executeTests} />

          <div className="test-results-panel">
            <div className="results-header">
              <h3>Test Results</h3>
              {runOutput && (
                <span className="runtime-meta">
                  {runOutput.passedCount}/{runOutput.totalCount} passed &middot; {runOutput.runtimeMs} ms
                </span>
              )}
            </div>

            {!runOutput ? (
              <p className="results-placeholder">
                Press <strong>Run Tests</strong> (or Ctrl+Enter) to execute your solution.
              </p>
            ) : runOutput.error ? (
              <div className="runner-error">{runOutput.error}</div>
            ) : (
              <div className="test-cases-list">
                {runOutput.results.map((tc) => (
                  <div className={`test-case-card ${tc.passed ? "passed" : "failed"}`} key={tc.index}>
                    <div className="tc-head">
                      <span>
                        Case #{tc.index} {tc.hidden ? "(Hidden)" : ""}
                      </span>
                      <strong>{tc.passed ? "PASS" : "FAIL"}</strong>
                    </div>
                    {!tc.hidden && (
                      <div className="tc-body">
                        <div>
                          <span>Input:</span> <code>{tc.input}</code>
                        </div>
                        <div>
                          <span>Expected:</span> <code>{tc.expected}</code>
                        </div>
                        <div>
                          <span>Actual:</span> <code>{tc.error || tc.actual}</code>
                        </div>
                      </div>
                    )}
                    {tc.hidden && tc.error && <div className="tc-error">{tc.error}</div>}
                  </div>
                ))}
              </div>
            )}

            {runOutput?.logs?.length > 0 && (
              <div className="console-logs">
                <h4>Console Output</h4>
                <pre>{runOutput.logs.join("\n")}</pre>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ChallengeSolver;
