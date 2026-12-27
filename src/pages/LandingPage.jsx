import {
  ArrowRight,
  BarChart3,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
  Bell,
  CheckCircle2,
} from "lucide-react";
import Logo from "../components/common/Logo";

const FEATURES = [
  {
    icon: Wallet,
    title: "Smart Expense & Income Tracking",
    desc: "Record every rupee with categories, payment methods, search, filters, and quick edit controls.",
  },
  {
    icon: BarChart3,
    title: "Clear Visual Analytics",
    desc: "Understand monthly cashflow, category breakdowns, weekly spending patterns, and savings rate at a glance.",
  },
  {
    icon: TrendingUp,
    title: "Monthly Budget Control",
    desc: "Set overall and category-wise limits with clear Within Limit, Approaching Limit, and Exceeded indicators.",
  },
  {
    icon: Target,
    title: "Savings Goals Tracker",
    desc: "Plan emergency funds, courses, or purchases with live contribution tracking and progress bars.",
  },
  {
    icon: Sparkles,
    title: "AI Financial Assistant Ready",
    desc: "Ask plain-language questions about your spending habits. Designed for seamless Gemini API integration.",
  },
  {
    icon: Bell,
    title: "Proactive Alerts & Privacy",
    desc: "Stay notified on budget thresholds and keep full control over exporting or clearing your data.",
  },
];

const BENEFITS = [
  "Simple, clutter-free interface inspired by modern fintech products.",
  "Starts clean for every new user — no confusing fake financial records.",
  "Responsive across desktop, laptop, tablet, and mobile screens.",
  "Built with clean React and JavaScript ready for MERN backend integration.",
];

export default function LandingPage({ onNavigate, onOpenDemoApp }) {
  return (
    <div className="landing-page">
      {/* Navbar */}
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />

          <nav className="landing-nav-links" aria-label="Landing navigation">
            <a href="#features">Features</a>
            <a href="#ai-section">AI Insights</a>
            <a href="#benefits">Benefits</a>
          </nav>

          <div className="row-gap">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate("login")}
            >
              Log In
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate("signup")}
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <section className="landing-hero">
        <div>
          <span className="badge badge-primary">
            <Sparkles size={12} /> AI-Powered Personal Finance
          </span>
          <h1 className="landing-hero-title">
            Take Control of Your Money. Understand Every Rupee.
          </h1>
          <p className="landing-hero-desc">
            SpendWise AI moves beyond basic expense lists. Record income and expenses, monitor
            monthly budgets, track savings goals, and prepare for intelligent AI spending insights
            — all in one calm, focused dashboard.
          </p>

          <div className="row-gap">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate("signup")}
            >
              Get Started <ArrowRight size={17} />
            </button>
            <a href="#features" className="btn btn-secondary btn-lg">
              Explore Features
            </a>
          </div>

          <div className="mt-3">
            <button
              type="button"
              className="link-btn"
              onClick={onOpenDemoApp}
            >
              Open the dashboard workspace directly →
            </button>
          </div>
        </div>

        {/* Neutral visual interface preview (no fake personal data) */}
        <div className="landing-preview-card" aria-label="Application interface preview">
          <div className="row-between mb-3">
            <span className="font-bold text-sm">SpendWise AI Workspace</span>
            <span className="badge badge-neutral">Interface Preview</span>
          </div>

          <div className="grid-2 mb-3" style={{ gap: 10 }}>
            <div className="card card-compact">
              <div className="text-xs text-muted">Total Balance</div>
              <div className="font-bold mt-1" style={{ fontSize: 18 }}>—</div>
              <div className="text-xs text-muted">Updates as you add entries</div>
            </div>
            <div className="card card-compact">
              <div className="text-xs text-muted">Monthly Budget</div>
              <div className="font-bold mt-1" style={{ fontSize: 18 }}>—</div>
              <div className="text-xs text-muted">Live utilization tracking</div>
            </div>
          </div>

          <div className="card card-compact mb-3">
            <div className="row-between text-xs mb-2">
              <span className="font-semibold">Category Budget Tracking</span>
              <span className="text-income font-semibold">Within Limit</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill income" style={{ width: "42%" }} />
            </div>
            <div className="row-between text-xs mt-2 mb-2">
              <span className="font-semibold">Approaching Threshold</span>
              <span className="text-warning font-semibold">80%+ Alert</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill warning" style={{ width: "84%" }} />
            </div>
          </div>

          <div
            className="alert alert-info"
            style={{ fontSize: 12.5 }}
          >
            <Sparkles size={15} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              AI Assistant & Insights are ready for your recorded data and future Gemini API
              integration.
            </span>
          </div>
        </div>
      </section>

      {/* Product Features */}
      <section id="features" className="landing-section alt">
        <div className="landing-section-inner">
          <div className="landing-section-header">
            <h2 className="landing-section-title">Everything you need to manage money clearly</h2>
            <p className="text-secondary">
              Designed for students, early-career professionals, and anyone who wants practical
              financial clarity without spreadsheets.
            </p>
          </div>

          <div className="grid-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card">
                <div className="kpi-icon neutral mb-3">
                  <Icon size={17} />
                </div>
                <h3 className="card-title mb-2">{title}</h3>
                <p className="text-secondary text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI-powered insights section */}
      <section id="ai-section" className="landing-section">
        <div className="landing-section-inner">
          <div className="grid-2" style={{ alignItems: "center", gap: 36 }}>
            <div>
              <span className="badge badge-primary mb-2">Intelligent Financial Companion</span>
              <h2 className="landing-section-title mt-2">
                From raw transactions to actionable spending habits
              </h2>
              <p className="text-secondary mb-3">
                SpendWise AI includes dedicated views for an AI Financial Assistant, Spending
                Insights, and Monthly Expense Predictions. Right now, they work cleanly with your
                frontend state and clearly explain when more history is needed — ready to plug
                into the Gemini API during backend integration.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onOpenDemoApp}
              >
                Explore the Workspace <ArrowRight size={15} />
              </button>
            </div>

            <div className="card stack-sm" style={{ backgroundColor: "var(--color-bg)" }}>
              <div className="text-xs font-semibold text-muted">Example prompts you can ask</div>
              {[
                "How much did I spend this month?",
                "Which category has the highest expenses?",
                "Compare my spending with last month.",
                "Am I staying within my monthly budget?",
              ].map((prompt) => (
                <div
                  key={prompt}
                  style={{
                    padding: "11px 14px",
                    backgroundColor: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "8px",
                    fontSize: "13.5px",
                    fontWeight: 500,
                  }}
                >
                  {prompt}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Benefits section */}
      <section id="benefits" className="landing-section alt">
        <div className="landing-section-inner">
          <div className="grid-2" style={{ alignItems: "center", gap: 36 }}>
            <div>
              <h2 className="landing-section-title">Why SpendWise AI stands out</h2>
              <div className="stack-sm mt-3">
                {BENEFITS.map((item) => (
                  <div key={item} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <CheckCircle2
                      size={18}
                      className="text-income"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <span className="text-secondary text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="row-gap mb-2">
                <ShieldCheck size={20} className="text-income" />
                <h3 className="card-title">Transparent Frontend State</h3>
              </div>
              <p className="text-secondary text-sm mb-3">
                This frontend stage stores your demo entries locally in your browser without
                sending financial data to external servers. MongoDB, authentication, and Gemini AI
                integration are planned for the backend phase.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => onNavigate("signup")}
              >
                Create Your Free Account
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <Logo />
          <span>© {new Date().getFullYear()} SpendWise AI — Personal Expense Tracker (Frontend Stage)</span>
          <div className="row-gap">
            <button type="button" className="link-btn" onClick={() => onNavigate("login")}>
              Log In
            </button>
            <button type="button" className="link-btn" onClick={() => onNavigate("signup")}>
              Sign Up
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
