import { Link } from "react-router-dom";
import Chatbot from "../components/Chatbot";
import ThemeSwitcher from "../components/ThemeSwitcher";

export default function ChatPage() {
  return (
    <div className="dashboard-shell bg-app-gradient min-h-screen">
      <section className="section-card">
        <div className="section-header">
          <div>
            <p className="eyebrow">Customer support</p>
            <h1>Ask SupportLens</h1>
            <p className="subhead">
              Every message is treated as an independent trace so that classification and response
              metrics stay easy to audit.
            </p>
          </div>
          <div className="section-actions">
            <ThemeSwitcher />
            <Link to="/dashboard" className="ghost-btn">
              View dashboard
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="notice-panel text-xs text-muted">
            Responses are generated in real-time and persisted as traces so the observability
            dashboard can report stats on total traces, category share, and response latency.
          </div>
          <div className="chat-panel">
            <Chatbot />
          </div>
        </div>
      </section>
    </div>
  );
}
