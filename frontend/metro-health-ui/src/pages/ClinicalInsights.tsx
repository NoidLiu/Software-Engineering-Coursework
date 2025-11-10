import { useCallback, useEffect, useState } from "react";

import apiClient from "../api/client";
import { MetricCard } from "../components/MetricCard";
import { StatusPill } from "../components/StatusPill";

interface Feedback {
  id: number;
  patient_id: number;
  rating: number;
  comment: string;
  sentiment_score: number;
  status: string;
  created_at: string;
}

export default function ClinicalInsights() {
  const [feedbackItems, setFeedbackItems] = useState<Feedback[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFeedback = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get("/feedback", { params: { statuses: ["new", "in_review"] } });
      setFeedbackItems(response.data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeedback();
  }, [fetchFeedback]);

  const closeFeedback = async (id: number) => {
    await apiClient.post(`/feedback/${id}/review`, { status: "closed" });
    await fetchFeedback();
  };

  const escalateFeedback = async (id: number) => {
    await apiClient.post(`/feedback/${id}/review`, { status: "in_review" });
    await fetchFeedback();
  };

  const sentimentAverage =
    feedbackItems.length === 0
      ? "Neutral"
      : (feedbackItems.reduce((sum, item) => sum + item.sentiment_score, 0) / feedbackItems.length).toFixed(2);

  return (
    <div className="grid" style={{ gap: "2rem" }}>
      <section className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        <MetricCard
          title="Items awaiting review"
          value={feedbackItems.length}
          subtitle="Patient feedback requiring attention"
          accent={feedbackItems.length > 0 ? "warning" : "success"}
        />
        <MetricCard title="Sentiment trend" value={sentimentAverage} subtitle="Calculated from AI scoring" />
        <MetricCard title="Refresh" value="Manual" subtitle="Use the refresh button to sync instantly" />
      </section>

      <section className="card" style={{ display: "grid", gap: "1rem" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0 }}>Voice of the Patient</h2>
            <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>
              Sentiment scores highlight positive or at-risk experiences that require clinician outreach.
            </p>
          </div>
          <button onClick={fetchFeedback} style={refreshButton} disabled={isLoading}>
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </header>
        {feedbackItems.length === 0 ? (
          <p>All caught up! No patient feedback requires review.</p>
        ) : (
          <div className="grid" style={{ gap: "0.75rem" }}>
            {feedbackItems.map((feedback) => (
              <article
                key={feedback.id}
                style={{
                  border: "1px solid #d6def0",
                  borderRadius: "16px",
                  padding: "1rem",
                  background: "#fff"
                }}
              >
                <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <strong>Feedback #{feedback.id}</strong>
                    <div style={{ color: "#64748b", fontSize: "0.85rem" }}>
                      {new Date(feedback.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <StatusPill value={feedback.status} />
                    <span className="pill" style={{ background: "#e0f2fe", color: "#0369a1" }}>
                      Rating {feedback.rating}/5
                    </span>
                    <span
                      className="pill"
                      style={{
                        background: feedback.sentiment_score >= 0 ? "#dcfce7" : "#fee2e2",
                        color: feedback.sentiment_score >= 0 ? "#047857" : "#b91c1c"
                      }}
                    >
                      Sentiment {feedback.sentiment_score.toFixed(2)}
                    </span>
                  </div>
                </header>
                <p style={{ color: "#334155" }}>{feedback.comment}</p>
                <footer style={{ display: "flex", gap: "0.75rem" }}>
                  <button style={actionButton} onClick={() => closeFeedback(feedback.id)}>
                    Resolve
                  </button>
                  <button style={{ ...actionButton, background: "#F97316" }} onClick={() => escalateFeedback(feedback.id)}>
                    Keep In Review
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

const actionButton: React.CSSProperties = {
  border: "none",
  borderRadius: "12px",
  padding: "0.6rem 1rem",
  background: "#0f172a",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer"
};

const refreshButton: React.CSSProperties = {
  ...actionButton,
  background: "#1F5AFF"
};
