import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (fields) => {
    const nextErrors = {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    };

    if (!fields.name.trim()) {
      nextErrors.name = "Full name is required.";
    }

    const trimmedEmail = fields.email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!fields.password.trim()) {
      nextErrors.password = "Password is required.";
    } else if (fields.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (!fields.confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (fields.password !== fields.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const validationErrors = validate({
      name,
      email,
      password,
      confirmPassword,
    });

    if (Object.values(validationErrors).some(Boolean)) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const result = await register(name, email, password);
    setIsSubmitting(false);

    if (!result.success) {
      setFormError(result.error || "Unable to create account.");
      return;
    }

    navigate("/dashboard", { replace: true });
  };

  return (
    <main className="auth-container">
      <section
        className="panel-card auth-card"
        aria-labelledby="register-heading"
      >
        <div className="auth-header">
          <h1 id="register-heading" className="auth-title">
            Create your StudyAI account
          </h1>
          <p className="auth-subtitle">
            Start organizing coursework and tracking study progress.
          </p>
        </div>

        {formError && (
          <div className="alert-error" role="alert">
            {formError}
          </div>
        )}

        <form className="task-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="register-name">Name</label>
            <input
              id="register-name"
              type="text"
              value={name}
              onChange={(e) => {
                const value = e.target.value;
                setName(value);
                if (errors.name) {
                  setErrors((prev) => ({
                    ...prev,
                    name: validate({ name: value, email, password, confirmPassword }).name,
                  }));
                }
              }}
              placeholder="Alice"
              aria-invalid={Boolean(errors.name)}
              autoComplete="name"
              disabled={isSubmitting}
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(e) => {
                const value = e.target.value;
                setEmail(value);
                if (errors.email) {
                  setErrors((prev) => ({
                    ...prev,
                    email: validate({ name, email: value, password, confirmPassword }).email,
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
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              value={password}
              onChange={(e) => {
                const value = e.target.value;
                setPassword(value);
                if (errors.password) {
                  setErrors((prev) => ({
                    ...prev,
                    password: validate({ name, email, password: value, confirmPassword }).password,
                  }));
                }
              }}
              placeholder="At least 6 characters"
              aria-invalid={Boolean(errors.password)}
              autoComplete="new-password"
              disabled={isSubmitting}
            />
            {errors.password && (
              <p className="field-error">{errors.password}</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="register-confirm">Confirm Password</label>
            <input
              id="register-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                const value = e.target.value;
                setConfirmPassword(value);
                if (errors.confirmPassword) {
                  setErrors((prev) => ({
                    ...prev,
                    confirmPassword: validate({ name, email, password, confirmPassword: value }).confirmPassword,
                  }));
                }
              }}
              placeholder="Re-enter your password"
              aria-invalid={Boolean(errors.confirmPassword)}
              autoComplete="new-password"
              disabled={isSubmitting}
            />
            {errors.confirmPassword && (
              <p className="field-error">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary btn-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
