import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (nextEmail, nextPassword) => {
    const nextErrors = { email: "", password: "" };
    const trimmedEmail = nextEmail.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!nextPassword.trim()) {
      nextErrors.password = "Password is required.";
    }

    return nextErrors;
  };

  const handleQuickFill = () => {
    setEmail("alice@example.com");
    setPassword("studyai123");
    setErrors({ email: "", password: "" });
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const validationErrors = validate(email, password);
    if (validationErrors.email || validationErrors.password) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (!result.success) {
      setFormError(result.error || "Unable to sign in.");
      return;
    }

    navigate(redirectTarget, { replace: true });
  };

  return (
    <main className="auth-container">
      <section className="panel-card auth-card" aria-labelledby="login-heading">
        <div className="auth-header">
          <h1 id="login-heading" className="auth-title">
            Sign in to StudyAI
          </h1>
          <p className="auth-subtitle">
            Access your task dashboard and study progress.
          </p>
        </div>

        {formError && (
          <div className="alert-error" role="alert">
            {formError}
          </div>
        )}

        <form className="task-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => {
                const value = e.target.value;
                setEmail(value);
                if (errors.email) {
                  setErrors((prev) => ({
                    ...prev,
                    email: validate(value, password).email,
                  }));
                }
              }}
              placeholder="alice@example.com"
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              disabled={isSubmitting}
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => {
                const value = e.target.value;
                setPassword(value);
                if (errors.password) {
                  setErrors((prev) => ({
                    ...prev,
                    password: validate(email, value).password,
                  }));
                }
              }}
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              autoComplete="current-password"
              disabled={isSubmitting}
            />
            {errors.password && (
              <p className="field-error">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary btn-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing In..." : "Sign In"}
          </button>

          <button
            type="button"
            className="btn-secondary btn-full"
            onClick={handleQuickFill}
            disabled={isSubmitting}
          >
            Fill Demo Account
          </button>
        </form>

        <p className="auth-footer">
          New to StudyAI? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
