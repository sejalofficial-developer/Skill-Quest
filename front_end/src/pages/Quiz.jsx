import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QUIZ_QUESTIONS } from "../data/courses";
import "./Quiz.css";

const Quiz = () => {
  const navigate = useNavigate();

  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const handleAnswer = (option) => {
    const isCorrect = option === QUIZ_QUESTIONS[current].answer;
    const nextScore = isCorrect ? score + 1 : score;

    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    if (current + 1 < QUIZ_QUESTIONS.length) {
      setCurrent((prev) => prev + 1);
    } else {
      const percentage = Math.round((nextScore / QUIZ_QUESTIONS.length) * 100);
      localStorage.setItem("lastQuizScore", String(percentage));
      setShowResult(true);
    }
  };

  const handleRetake = () => {
    setCurrent(0);
    setScore(0);
    setShowResult(false);
  };

  const percentage = Math.round((score / QUIZ_QUESTIONS.length) * 100);

  return (
    <div className="quiz-container">
      {!showResult ? (
        <div className="quiz-box">
          <p className="quiz-progress">
            Question {current + 1} of {QUIZ_QUESTIONS.length}
          </p>
          <h2>{QUIZ_QUESTIONS[current].question}</h2>

          <div className="options">
            {QUIZ_QUESTIONS[current].options.map((option) => (
              <button type="button" key={option} onClick={() => handleAnswer(option)}>
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="result-box">
          <h2>Quiz Completed</h2>
          <p className="result-score">
            Your Score: {score} / {QUIZ_QUESTIONS.length} ({percentage}%)
          </p>

          <div className="result-actions">
            <button type="button" className="retake-btn" onClick={handleRetake}>
              Retake Quiz
            </button>
            <button type="button" onClick={() => navigate("/dashboard")}>
              Go to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quiz;
