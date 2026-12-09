import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TaskContext";

const FEATURES = [
  {
    title: "Structured Task Management",
    description:
      "Organize coursework by subject, track pending vs. in-progress sessions, and keep deadlines visible.",
  },
  {
    title: "Priority Tracking",
    description:
      "Tag high, medium, and low priority items so your most critical study blocks stay front and center.",
  },
  {
    title: "Live Progress Insights",
    description:
      "Monitor completion rates, filter by status, and search across subjects instantly with local persistence.",
  },
];

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const { stats } = useTasks();

  return (
    <main className="home-container">
      <section className="hero-card">
        <span className="hero-eyebrow">StudyAI Workspace</span>
        <h1 className="hero-title">
          Focused study planning without the clutter.
        </h1>
        <p className="hero-subtitle">
          Stay on top of assignments, prioritize subjects, and measure your
          daily momentum in a clean student workspace.
        </p>

        <div className="hero-actions">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn-primary hero-btn">
              Go to Dashboard ({user?.name || "Student"})
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn-primary hero-btn">
                Get Started
              </Link>
              <Link to="/login" className="btn-secondary hero-btn">
                Sign In
              </Link>
            </>
          )}
        </div>

        <div className="hero-metrics">
          <div className="metric-chip">
            <strong>{stats.total}</strong> tasks tracked
          </div>
          <div className="metric-chip">
            <strong>{stats.pending}</strong> pending
          </div>
          <div className="metric-chip">
            <strong>{stats.completed}</strong> completed
          </div>
        </div>
      </section>

      <section className="features-grid" aria-label="Core features">
        {FEATURES.map((feature) => (
          <article key={feature.title} className="panel-card feature-card">
            <h2 className="feature-title">{feature.title}</h2>
            <p className="feature-desc">{feature.description}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
