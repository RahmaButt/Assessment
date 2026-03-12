import { useState } from "react";
import axios from "axios";
import { appendConversationEntry } from "../utils/conversationStorage";

export default function Chatbot({ onConversationUpdated }) {
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [traceSummary, setTraceSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendMessage = async () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    setLoading(true);
    setError("");

    try {
      const res = await axios.post("http://localhost:8000/chat", {
        user_message: trimmed,
      });

      const bot = res.data.bot_response || "";
      const trace = res.data.trace || null;

      setResponse(bot);

      if (trace) {
        const updatedConversation = appendConversationEntry(trace);
        setTraceSummary(trace);
        if (typeof onConversationUpdated === "function") {
          onConversationUpdated(updatedConversation);
        }
      }

      setMessage("");
    } catch (err) {
      console.error(err);
      setError("Unable to reach the trace service. Please retry in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const displayedResponse = traceSummary?.bot_response || response;
  const displayedQuestion = traceSummary?.user_message || "";
  const categoryLabel = traceSummary?.category || "General Inquiry";
  const traceLatency = traceSummary?.response_time_ms;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="support-question" className="text-sm font-semibold text-primary">
          Ask about a billing or subscription question
        </label>
        <p className="text-xs text-muted">
          Each request is handled independently, and every trace is saved for observability.
        </p>
      </div>

      <textarea
        id="support-question"
        rows={4}
        className="chat-input"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Example: I need to confirm my latest invoice for the Premium plan."
      />

      <div className="flex flex-wrap gap-3 items-center">
        <button
          className="accent-btn px-4 py-2 rounded"
          onClick={sendMessage}
          disabled={loading}
        >
          {loading ? "Waiting..." : "Send"}
        </button>
        <button
          className="ghost-btn"
          onClick={() => {
            setMessage("");
            setResponse("");
            setTraceSummary(null);
            setError("");
          }}
          disabled={loading}
        >
          Clear
        </button>
        <p className="text-xs uppercase tracking-wider text-muted">
          SaaS billing support only
        </p>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="chat-response-panel space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
          <span>Last trace</span>
          {traceLatency ? <span>{traceLatency} ms</span> : <span>&nbsp;</span>}
        </div>

        {displayedResponse ? (
          <div className="space-y-2 text-sm text-primary">
            {displayedQuestion ? (
              <p>
                <span className="font-semibold text-primary">You asked:</span>{" "}
                {displayedQuestion}
              </p>
            ) : (
              <p className="text-sm text-muted">
                Submit a question to capture the first trace.
              </p>
            )}
            <p>
              <span className="font-semibold text-primary">Support reply:</span>{" "}
              {displayedResponse}
            </p>
            <p className="text-xs text-muted">Category: {categoryLabel}</p>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Responses appear once the LLM returns a concise billing answer.
          </p>
        )}
      </div>
    </div>
  );
}
