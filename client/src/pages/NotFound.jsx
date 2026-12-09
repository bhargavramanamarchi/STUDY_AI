import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="detail-container">
      <section className="panel-card not-found-card">
        <span className="hero-eyebrow">404</span>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist in StudyAI.</p>
        <Link to="/" className="btn-primary inline-link-btn">
          Back to Home
        </Link>
      </section>
    </main>
  );
}
