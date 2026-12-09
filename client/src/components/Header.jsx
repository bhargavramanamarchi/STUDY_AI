import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/" className="brand brand-link">
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          <div>
            <span className="brand-title">StudyAI</span>
            <p className="brand-subtitle">Student Productivity Workspace</p>
          </div>
        </Link>

        <nav className="header-nav" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            Dashboard
          </NavLink>

          {isAuthenticated ? (
            <div className="header-auth-group">
              <span className="user-badge" title={user?.email || "Signed in"}>
                {user?.name || "Student"}
              </span>
              <button
                type="button"
                className="action-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="header-auth-group">
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `nav-link${isActive ? " active" : ""}`
                }
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `nav-link nav-link-cta${isActive ? " active" : ""}`
                }
              >
                Register
              </NavLink>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
