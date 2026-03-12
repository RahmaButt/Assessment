import { Fragment, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import ThemeSwitcher from "./ThemeSwitcher";

const CATEGORY_ORDER = [
  "Billing",
  "Refund",
  "Account Access",
  "Cancellation",
  "General Inquiry",
];

const CATEGORY_BADGES = {
  Billing: "badge-billing",
  Refund: "badge-refund",
  "Account Access": "badge-access",
  Cancellation: "badge-cancellation",
  "General Inquiry": "badge-general",
};

const API_BASE = "http://localhost:8000";

const truncateText = (value, length = 90) => {
  if (!value) return "-";
  return value.length <= length ? value : `${value.slice(0, length)}...`;
};

const formatTimestamp = (value) => {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleString();
};

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [traces, setTraces] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [expandedTrace, setExpandedTrace] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isTracesLoading, setIsTracesLoading] = useState(false);

  const loadAnalytics = async () => {
    try {
      const response = await axios.get(`${API_BASE}/analytics`);
      setAnalytics(response.data);
    } catch (error) {
      console.error("Failed to load analytics", error);
    }
  };

  const loadTraces = async () => {
    setIsTracesLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/traces`);
      const payload = Array.isArray(response.data) ? response.data : [];
      payload.sort((a, b) => {
        const first = new Date(b.timestamp || 0).getTime() || 0;
        const second = new Date(a.timestamp || 0).getTime() || 0;
        return first - second;
      });
      setTraces(payload);
    } catch (error) {
      console.error("Failed to load traces", error);
    } finally {
      setIsTracesLoading(false);
    }
  };

  const refreshAll = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([loadAnalytics(), loadTraces()]);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    refreshAll();
  }, []);

  const breakdownItems = useMemo(() => {
    const breakdown = analytics?.category_breakdown || {};
    return CATEGORY_ORDER.map((category) => {
      const entry = breakdown[category] || {};
      return {
        category,
        count: entry.count || 0,
        percentage: entry.percentage || 0,
      };
    });
  }, [analytics]);

  const filteredTraces = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLowerCase();
    return traces.filter((trace) => {
      if (categoryFilter && trace.category !== categoryFilter) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const haystack = `${trace.user_message || ""} ${trace.bot_response || ""}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [traces, categoryFilter, searchTerm]);

  const handleCategoryChange = (value) => {
    setCategoryFilter(value);
    setExpandedTrace("");
  };

  const toggleExpanded = (id) => {
    setExpandedTrace((prev) => (prev === id ? "" : id));
  };

  return (
    <div className="dashboard-shell bg-app-gradient">
      <section className="section-card aggregate-section">
        <div className="section-header">
          <div>
            <p className="eyebrow">Observability Dashboard</p>
            <h1>SupportLens overview</h1>
            <p className="subhead">
              Live telemetry for every trace processed by the conversation engine.
            </p>
          </div>
          <div className="section-actions">
            <ThemeSwitcher />
            <button className="ghost-btn" onClick={refreshAll} disabled={isRefreshing}>
              {isRefreshing ? "Refreshing..." : "Refresh data"}
            </button>
            <Link to="/" className="ghost-btn">
              Open chat
            </Link>
          </div>
        </div>

        <div className="summary-grid">
          <article className="stat-card">
            <p className="stat-label">Total traces processed</p>
            <p className="stat-value">
              {analytics ? analytics.total_traces.toLocaleString() : "--"}
            </p>
          </article>
          <article className="stat-card">
            <p className="stat-label">Average response time</p>
            <p className="stat-value">
              {analytics
                ? `${Math.round(analytics.avg_response_time).toLocaleString()} ms`
                : "--"}
            </p>
          </article>
          <article className="stat-card">
            <p className="stat-label">Tracked categories</p>
            <p className="stat-value">{CATEGORY_ORDER.length}</p>
          </article>
        </div>

        <div className="breakdown-grid">
          {breakdownItems.map((item) => {
            const width = Math.min(Math.max(item.percentage, 0), 100);
            return (
              <article key={item.category} className="breakdown-card">
                <div className="breakdown-title">
                  <span>{item.category}</span>
                  <span>
                    {item.count} ({item.percentage}%)
                  </span>
                </div>
                <div className="breakdown-bar">
                  <div style={{ width: `${width}%` }} />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section-card traces-section">
        <div className="section-header">
          <div>
            <p className="eyebrow">Trace List</p>
            <h2>Most recent conversations</h2>
          </div>
          <div className="filters">
            <input
              type="search"
              className="filter-input"
              placeholder="Search user or bot text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <select
              className="filter-input"
              value={categoryFilter}
              onChange={(event) => handleCategoryChange(event.target.value)}
            >
              <option value="">All categories</option>
              {CATEGORY_ORDER.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="trace-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User message</th>
                <th>Bot response</th>
                <th>Category</th>
                <th>Response time</th>
              </tr>
            </thead>
            <tbody>
              {filteredTraces.map((trace) => (
                <Fragment key={trace.id}>
                  <tr
                    className="trace-row"
                    onClick={() => toggleExpanded(trace.id)}
                    tabIndex={0}
                    role="button"
                  >
                    <td>{formatTimestamp(trace.timestamp)}</td>
                    <td className="truncate-col">{truncateText(trace.user_message)}</td>
                    <td className="truncate-col">{truncateText(trace.bot_response)}</td>
                    <td>
                      <span
                        className={`badge-pill ${CATEGORY_BADGES[trace.category] || "badge-default"}`}
                      >
                        {trace.category || "Unlabeled"}
                      </span>
                    </td>
                    <td>
                      {trace.response_time_ms || trace.response_time_ms === 0
                        ? `${trace.response_time_ms} ms`
                        : "-"}
                    </td>
                  </tr>
                  {expandedTrace === trace.id && (
                    <tr className="trace-detail-row">
                      <td colSpan={5}>
                        <div className="detail-grid">
                          <div>
                            <p className="detail-label">User message</p>
                            <p className="detail-text">{trace.user_message || "-"}</p>
                          </div>
                          <div>
                            <p className="detail-label">Bot response</p>
                            <p className="detail-text">{trace.bot_response || "-"}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
          {isTracesLoading && (
            <p className="empty-state">Loading trace list...</p>
          )}
          {!isTracesLoading && filteredTraces.length === 0 && (
            <p className="empty-state">No traces match the current filters.</p>
          )}
        </div>
      </section>
    </div>
  );
}
