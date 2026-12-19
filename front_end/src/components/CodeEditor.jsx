import { useRef } from "react";
import "./CodeEditor.css";

const CodeEditor = ({ value, onChange, onRun, placeholder = "// Write JavaScript code here..." }) => {
  const textareaRef = useRef(null);
  const gutterRef = useRef(null);

  const lines = Math.max(1, value.split("\n").length);

  const handleScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && onRun) {
      e.preventDefault();
      onRun();
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${value.slice(0, start)}  ${value.slice(end)}`;
      onChange(updated);

      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  };

  return (
    <div className="code-editor-shell">
      <div className="line-gutter" ref={gutterRef} aria-hidden="true">
        {Array.from({ length: lines }, (_, idx) => (
          <div key={idx + 1}>{idx + 1}</div>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        className="code-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        aria-label="JavaScript code editor"
      />
    </div>
  );
};

export default CodeEditor;
