import { useState } from "react";
import { Sparkles, Send, ArrowRight, AlertCircle } from "lucide-react";
import { aiApi } from "../services/api";
import { generateDemoAiReply } from "../utils/finance";

const SUGGESTED_QUESTIONS = [
  "How much did I spend this month?",
  "Which category has the highest expenses?",
  "Compare my spending with last month.",
  "How can I reduce unnecessary expenses?",
  "Am I staying within my monthly budget?",
  "What are my biggest spending habits?",
];

export default function AiAssistantPage({
  transactions,
  budgets,
  overallBudgetLimit,
  settings,
  isAuthenticated,
  onNavigate,
}) {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: isAuthenticated
        ? "Welcome to SpendWise AI Assistant! Ask a question about your recorded MongoDB transactions, budgets, or spending habits."
        : "Welcome to the SpendWise AI Assistant preview. Sign in to use the live Gemini AI backend, or ask a question below using local demo logic.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function sendQuestion(rawQuestion) {
    const question = rawQuestion.trim();
    if (!question || isLoading) return;

    setErrorMsg("");
    setInput("");
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: question },
    ]);
    setIsLoading(true);

    try {
      if (isAuthenticated) {
        const { reply } = await aiApi.chat(question);
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: "assistant", text: reply, source: "gemini" },
        ]);
      } else {
        const reply = generateDemoAiReply(
          question,
          transactions,
          budgets,
          overallBudgetLimit,
          settings.currency
        );
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: "assistant", text: reply, source: "demo" },
        ]);
      }
    } catch (err) {
      setErrorMsg(err.message || "Unable to reach AI assistant right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendQuestion(input);
  }

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">AI Financial Assistant</h2>
          <p className="page-subtitle">
            Frontend demonstration interface — ready for future Gemini API integration.
          </p>
        </div>
        <span className={`badge ${isAuthenticated ? "badge-income" : "badge-warning"}`}>
          {isAuthenticated ? "Connected to Gemini API Route" : "Demo Mode (Sign In for Live AI)"}
        </span>
      </div>

      <div className="grid-ai-layout">
        {/* Chat Card */}
        <div className="card chat-card">
          <div className="chat-header">
            <div className="row-gap">
              <span className="kpi-icon neutral">
                <Sparkles size={16} />
              </span>
              <div>
                <div className="card-title">SpendWise AI Assistant</div>
                <div className="text-xs text-muted">
                  Summarizes only the transactions currently in this browser session
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                setMessages([
                  {
                    id: `welcome-${Date.now()}`,
                    role: "assistant",
                    text: "Conversation cleared. Ask any question below to test the frontend assistant preview.",
                  },
                ])
              }
            >
              Clear Chat
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble ${msg.role}`}>
                {msg.role === "assistant" && (
                  <div
                    className="text-xs font-semibold mb-1"
                    style={{ color: "var(--color-accent)" }}
                  >
                    {msg.source === "gemini" ? "SpendWise Gemini AI" : "Demo Assistant"}
                  </div>
                )}
                {msg.text}
              </div>
            ))}

            {isLoading && (
              <div className="chat-bubble assistant text-muted">
                Analyzing your local records...
              </div>
            )}

            {errorMsg && (
              <div className="alert alert-error">
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          <form className="chat-input-bar" onSubmit={handleSubmit}>
            <input
              type="text"
              className="form-input"
              placeholder="Ask about your spending, budgets, or habits..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!input.trim() || isLoading}
            >
              Ask AI <Send size={14} />
            </button>
          </form>
        </div>

        {/* Right Side Panel */}
        <div className="stack-md">
          <div className="card">
            <h3 className="card-title mb-3">Suggested Questions</h3>
            <div className="stack-sm">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="suggested-q-btn"
                  onClick={() => sendQuestion(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="card-title mb-3">Related AI Tools</h3>
            <div className="stack-sm">
              <button
                type="button"
                className="btn btn-secondary btn-block"
                style={{ justifyContent: "space-between" }}
                onClick={() => onNavigate("ai-insights")}
              >
                <span>AI Spending Insights</span>
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-block"
                style={{ justifyContent: "space-between" }}
                onClick={() => onNavigate("predictions")}
              >
                <span>Monthly Expense Prediction</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
