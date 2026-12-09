export default function Header({ pendingCount = 0 }) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          <div>
            <h1 className="brand-title">StudyAI</h1>
            <p className="brand-subtitle">
              Student Productivity Workspace
            </p>
          </div>
        </div>

        <nav className="header-nav" aria-label="Primary navigation">
          <a href="#dashboard" className="nav-link active">
            Tasks
          </a>
          <a href="#progress" className="nav-link">
            Progress
          </a>
          <span className="header-pill" title="Tasks currently pending">
            {pendingCount} pending
          </span>
        </nav>
      </div>
    </header>
  );
}
