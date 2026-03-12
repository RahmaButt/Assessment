import { Link } from "react-router-dom";
import Chatbot from "../components/Chatbot";
import ThemeSwitcher from "../components/ThemeSwitcher";

const insightCards = [
  {
    label: "Live traces",
    value: "42",
    note: "Captured during today’s testing window",
  },
  {
    label: "Average latency",
    value: "640 ms",
    note: "Based on the last five replies",
  },
  {
    label: "Test coverage",
    value: "4 channels",
    note: "Billing, subscriptions, refunds, access",
  },
];

export default function ChatPage() {
  return (
    <div className="dashboard-shell bg-app-gradient min-h-screen">
      <section className="section-card chat-page-card">
        <div className="chat-page-header">
          <div>
            <p className="eyebrow">Customer support</p>
            <h1>Ask SupportLens</h1>
            <p className="subhead">
              Every message becomes a trace so you can audit classification, response, and latency
              metrics in one trace-first workflow.
            </p>
          </div>
          <div className="section-actions chat-header-actions">
            <ThemeSwitcher />
            <Link to="/dashboard" className="ghost-btn">
              View dashboard
            </Link>
          </div>
        </div>

        <div className="chat-page-layout">
          <div className="chat-page-info">
            <div className="assistant-callout">
              <h2>Designed for billing, subscription, and refund questions</h2>
              <p className="text-muted-strong">
                Submit a question and SupportLens will treat it as a dedicated trace, log the
                category, capture latency, and offer a human-friendly reply you can rerun any time.
              </p>
              <div className="info-grid">
                {insightCards.map((card) => (
                  <article key={card.label} className="info-card">
                    <p className="info-card-label">{card.label}</p>
                    <p className="info-card-value">{card.value}</p>
                    <p className="info-card-note">{card.note}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          <div className="chat-page-main">
            <div className="notice-panel notice-panel--chat text-xs text-muted">
              Responses are generated in real-time and persisted as traces so the observability
              dashboard can report stats on total traces, category share, and response latency.
              <span className="status-pill">Observability enabled</span>
            </div>
            <div className="chat-panel">
              <Chatbot />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
