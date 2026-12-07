export default function Header() {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            SA
          </span>
          <div>
            <h1 className="brand-title">
              StudyAI — AI-Powered Student Productivity Platform
            </h1>
            <p className="brand-subtitle">
              Plan study sessions, prioritize coursework, and track progress.
            </p>
          </div>
        </div>

        <nav className="header-nav" aria-label="Primary navigation">
          <a href="#dashboard" className="nav-link active">
            Dashboard
          </a>
          <a href="#tasks" className="nav-link">
            Tasks
          </a>
          <a href="#study-plan" className="nav-link">
            Study Plan
          </a>
        </nav>
      </div>
    </header>
  );
}
