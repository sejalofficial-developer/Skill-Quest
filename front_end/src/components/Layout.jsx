import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./Layout.css";

const Layout = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    navigate("/", { replace: true });
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div>
          <h2 className="sidebar-brand">SkillQuest</h2>
          <nav aria-label="Main navigation">
            <ul className="sidebar-nav">
              <li>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                >
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/courses"
                  className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                >
                  Courses
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/quiz"
                  className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                >
                  Quiz
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>

        <button type="button" onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
