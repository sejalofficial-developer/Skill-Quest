import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { COURSES } from "../data/courses";
import "./Courses.css";

const getInitialCourses = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("courseProgress") || "{}");
    return COURSES.map((course) => ({
      ...course,
      progress: typeof saved[course.id] === "number" ? saved[course.id] : course.progress,
    }));
  } catch {
    return COURSES;
  }
};

const Courses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState(getInitialCourses);

  const handleContinue = (courseId) => {
    const target = courses.find((course) => course.id === courseId);
    if (!target) return;

    if (target.progress >= 100) {
      navigate("/quiz");
      return;
    }

    const updated = courses.map((course) =>
      course.id === courseId
        ? { ...course, progress: Math.min(100, course.progress + 20) }
        : course
    );

    setCourses(updated);

    const progressMap = updated.reduce((acc, course) => {
      acc[course.id] = course.progress;
      return acc;
    }, {});
    localStorage.setItem("courseProgress", JSON.stringify(progressMap));
  };

  return (
    <div className="courses-container">
      <h2 className="heading">My Courses</h2>

      <div className="course-list">
        {courses.map((course) => {
          const isComplete = course.progress >= 100;

          return (
            <article className="course-card" key={course.id}>
              <h3>{course.title}</h3>
              <p>{course.description}</p>

              <div className="progress-section">
                <span>{course.progress}% complete</span>
              </div>

              <div
                className="progress-bar"
                role="progressbar"
                aria-valuenow={course.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${course.title} progress`}
              >
                <div className="progress" style={{ width: `${course.progress}%` }}></div>
              </div>

              <button
                type="button"
                className={`start-btn${isComplete ? " completed" : ""}`}
                onClick={() => handleContinue(course.id)}
              >
                {isComplete ? "Completed — Take Quiz" : "Continue (+20%)"}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default Courses;
