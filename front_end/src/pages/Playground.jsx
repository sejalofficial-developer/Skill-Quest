import { useState } from "react";
import CodeEditor from "../components/CodeEditor";
import { runPlaygroundCode } from "../utils/codeRunner";
import "./Playground.css";

const SNIPPETS = {
  welcome: `// SkillQuest JavaScript Playground\nconst skills = ["Arrays", "Strings", "Algorithms", "React"];\nconsole.log("Practicing:", skills.join(", "));\n\nconst squares = [1, 2, 3, 4, 5].map((n) => n * n);\nconsole.log("Squares:", squares);\n`,
  fibonacci: `function fibonacci(n) {\n  const seq = [0, 1];\n  for (let i = 2; i < n; i++) {\n    seq.push(seq[i - 1] + seq[i - 2]);\n  }\n  return seq.slice(0, n);\n}\n\nconsole.log("First 10 Fibonacci numbers:");\nconsole.log(fibonacci(10));\n`,
  frequency: `function countChars(str) {\n  const counts = {};\n  for (const ch of str.toLowerCase()) {\n    if (ch === " ") continue;\n    counts[ch] = (counts[ch] || 0) + 1;\n  }\n  return counts;\n}\n\nconsole.log(countChars("Skill Quest"));\n`,
};

const Playground = () => {
  const [code, setCode] = useState(SNIPPETS.welcome);
  const [output, setOutput] = useState(null);
  const [running, setRunning] = useState(false);

  const handleRun = async () => {
    setRunning(true);
    const result = await runPlaygroundCode(code);
    setOutput(result);
    setRunning(false);
  };

  return (
    <div className="playground-page">
      <div className="page-header">
        <div>
          <h1>Online Code Editor</h1>
          <p>Write, test, and debug JavaScript safely in an isolated browser sandbox (Ctrl+Enter to run).</p>
        </div>
        <div className="snippet-buttons">
          <button type="button" className="snippet-btn" onClick={() => setCode(SNIPPETS.welcome)}>
            Basics
          </button>
          <button type="button" className="snippet-btn" onClick={() => setCode(SNIPPETS.fibonacci)}>
            Fibonacci
          </button>
          <button type="button" className="snippet-btn" onClick={() => setCode(SNIPPETS.frequency)}>
            Char Counter
          </button>
        </div>
      </div>

      <div className="playground-card">
        <div className="editor-toolbar">
          <span className="lang-pill">JavaScript (Sandboxed Web Worker)</span>
          <div className="toolbar-actions">
            <button type="button" className="reset-btn" onClick={() => setOutput(null)}>
              Clear Output
            </button>
            <button type="button" className="primary-btn" onClick={handleRun} disabled={running}>
              {running ? "Running..." : "Run Code"}
            </button>
          </div>
        </div>

        <div className="playground-editor-wrap">
          <CodeEditor value={code} onChange={setCode} onRun={handleRun} />
        </div>

        <div className="playground-console">
          <div className="console-bar">
            <span>Console Output</span>
            {output && <span>{output.runtimeMs} ms</span>}
          </div>

          {!output ? (
            <p className="console-empty">Click &ldquo;Run Code&rdquo; to see output here.</p>
          ) : (
            <div className="console-lines">
              {output.logs.map((entry, idx) => (
                <pre key={idx} className={`console-line console-${entry.level}`}>
                  {entry.text}
                </pre>
              ))}
              {output.error && <pre className="console-line console-error">Error: {output.error}</pre>}
              {!output.error && output.logs.length === 0 && (
                <p className="console-empty">Finished with no console output.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Playground;
