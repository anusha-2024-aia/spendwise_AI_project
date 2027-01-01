import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Mail } from "lucide-react";
import Logo from "../components/common/Logo";

export default function LoginPage({ onLogin, onNavigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [forgotNotice, setForgotNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setForgotNotice(false);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("Invalid email or password. Please check your credentials and try again.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);
    try {
      await onLogin({ email: email.trim(), password, rememberMe });
    } catch (err) {
      setErrorMessage(err.message || "Unable to sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-header">
        <Logo onClick={() => onNavigate("landing")} />
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">
          Sign in to review your monthly budgets and AI spending insights.
        </p>
      </div>

      <div className="auth-card">
        {errorMessage && (
          <div className="alert alert-error mb-3" role="alert">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {forgotNotice && (
          <div className="alert alert-info mb-3" role="status">
            <span>
              Password reset emails will be available after the Node.js & email backend is
              connected. For this frontend preview, sign in with any valid email and 6+ character
              password.
            </span>
          </div>
        )}

        <form className="stack-md" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Email address
            </label>
            <div className="input-wrapper">
              <span className="input-leading-icon">
                <Mail size={15} />
              </span>
              <input
                id="login-email"
                type="email"
                className={`form-input has-leading ${errorMessage ? "error" : ""}`}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <button
                type="button"
                className="link-btn"
                style={{ fontSize: 12 }}
                onClick={() => setForgotNotice(true)}
              >
                Forgot password?
              </button>
            </div>
            <div className="input-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                className={`form-input has-trailing ${errorMessage ? "error" : ""}`}
                placeholder="Enter your password"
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
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me for 30 days</span>
          </label>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Logging In..." : "Log In"}
          </button>
        </form>
      </div>

      <p className="auth-footer">
        New to SpendWise AI?{" "}
        <button type="button" className="link-btn" onClick={() => onNavigate("signup")}>
          Create an account
        </button>
      </p>
    </div>
  );
}
