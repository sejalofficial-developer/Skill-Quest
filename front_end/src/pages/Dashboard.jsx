import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { COURSES } from "../data/courses";
import "./Dashboard.css";

const readCourseProgress = () => {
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

const Dashboard = () => {
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem("userEmail") || "");
  const courses = readCourseProgress();
  const totalCourses = courses.length;
  const completedCourses = courses.filter((c) => c.progress >= 100).length;
  const pendingCourses = totalCourses - completedCourses;
  const lastQuizScore = localStorage.getItem("lastQuizScore");

  useEffect(() => {
    let active = true;

    api
      .get("/me")
      .then((res) => {
        if (active && res.data?.user?.email) {
          setUserEmail(res.data.user.email);
          localStorage.setItem("userEmail", res.data.user.email);
        }
      })
      .catch(() => {
        // 401 is handled by the Axios response interceptor
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="dashboard-view">
      <header className="navbar">
        <h3>Welcome Back</h3>
        <p>{userEmail || "Learner Dashboard"}</p>
      </header>

      <section className="cards" aria-label="Learning summary">
        <div className="card">
          <h4>Total Courses</h4>
          <p>{totalCourses}</p>
        </div>

        <div className="card">
          <h4>Completed</h4>
          <p>{completedCourses}</p>
        </div>

        <div className="card">
          <h4>Pending</h4>
          <p>{pendingCourses}</p>
        </div>

        <div className="card">
          <h4>Latest Quiz Score</h4>
          <p>{lastQuizScore !== null ? `${lastQuizScore}%` : "N/A"}</p>
        </div>
      </section>

      <section className="quick-actions">
        <Link to="/courses" className="action-btn">
          Browse Courses
        </Link>
        <Link to="/quiz" className="action-btn secondary">
          Take Quiz
        </Link>
      </section>
    </div>
  );
};

export default Dashboard;
