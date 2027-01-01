import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Mail } from "lucide-react";
import Logo from "../components/common/Logo";

export default function SignupPage({ onSignup, onNavigate }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    const next = {};
    if (!fullName.trim()) {
      next.fullName = "Please enter your full name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = "Please enter a valid email address.";
    }
    if (password.length < 8) {
      next.password = "Password must be at least 8 characters long.";
    }
    if (confirmPassword !== password) {
      next.confirmPassword = "Passwords do not match. Please re-enter carefully.";
    }
    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError("");
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSignup({ name: fullName.trim(), email: email.trim(), password });
    } catch (err) {
      setApiError(err.message || "Unable to create account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const hasErrors = Object.keys(errors).length > 0;
  const strongPassword =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  return (
    <div className="auth-page">
      <div className="auth-header">
        <Logo onClick={() => onNavigate("landing")} />
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">
          Start tracking your personal income, expenses, and AI insights in minutes.
        </p>
      </div>

      <div className="auth-card">
        {(hasErrors || apiError) && (
          <div className="alert alert-error mb-3" role="alert">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              {apiError || "Please fix the highlighted fields below before creating your account."}
            </span>
          </div>
        )}

        <form className="stack-md" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="signup-name">
              Full name
            </label>
            <input
              id="signup-name"
              type="text"
              className={`form-input ${errors.fullName ? "error" : ""}`}
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            {errors.fullName && <span className="form-error">{errors.fullName}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-email">
              Email address
            </label>
            <div className="input-wrapper">
              <span className="input-leading-icon">
                <Mail size={15} />
              </span>
              <input
                id="signup-email"
                type="email"
                className={`form-input has-leading ${errors.email ? "error" : ""}`}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-password">
              Password
            </label>
            <div className="input-wrapper">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                className={`form-input has-trailing ${errors.password ? "error" : ""}`}
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="input-trailing-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password ? (
              <span className="form-error">{errors.password}</span>
            ) : password.length > 0 ? (
              <span className={strongPassword ? "form-hint text-income" : "form-hint"}>
                {strongPassword
                  ? "Strong password: includes uppercase, number, and symbol."
                  : "Tip: add uppercase letters, numbers, and a symbol for a stronger password."}
              </span>
            ) : null}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-confirm">
              Confirm password
            </label>
            <div className="input-wrapper">
              <input
                id="signup-confirm"
                type={showConfirm ? "text" : "password"}
                className={`form-input has-trailing ${errors.confirmPassword ? "error" : ""}`}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button
                type="button"
                className="input-trailing-btn"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
              >
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className="form-error">{errors.confirmPassword}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block mt-1"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>
      </div>

      <p className="auth-footer">
        Already have an account?{" "}
        <button type="button" className="link-btn" onClick={() => onNavigate("login")}>
          Log in
        </button>
      </p>
      <p className="form-hint mt-2" style={{ textAlign: "center" }}>
        Frontend stage note: Accounts are stored locally for demo purposes until backend auth is
        connected.
      </p>
    </div>
  );
}
