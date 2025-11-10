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

type AppointmentStatus = "requested" | "confirmed" | "completed" | "canceled";

interface Appointment {
  id: number;
  patient_name?: string;
  clinician_name?: string;
  scheduled_for: string;
  reason: string;
  status: AppointmentStatus;
}

export default function ClinicalInsights() {
  const [feedbackItems, setFeedbackItems] = useState<Feedback[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isFeedbackLoading, setIsFeedbackLoading] = useState(false);
  const [isAppointmentLoading, setIsAppointmentLoading] = useState(false);
  const [appointmentView, setAppointmentView] = useState<"active" | "history">("active");

  const fetchFeedback = useCallback(async () => {
    setIsFeedbackLoading(true);
    try {
      const response = await apiClient.get("/feedback", { params: { statuses: ["new", "in_review"] } });
      setFeedbackItems(response.data);
    } finally {
      setIsFeedbackLoading(false);
    }
  }, []);

  const fetchAppointments = useCallback(async () => {
    setIsAppointmentLoading(true);
    try {
      const response = await apiClient.get("/appointments/assigned");
      setAppointments(response.data);
    } finally {
      setIsAppointmentLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeedback();
    fetchAppointments();
  }, [fetchFeedback, fetchAppointments]);

  const closeFeedback = async (id: number) => {
    await apiClient.post(`/feedback/${id}/review`, { status: "closed" });
    await fetchFeedback();
  };

  const escalateFeedback = async (id: number) => {
    await apiClient.post(`/feedback/${id}/review`, { status: "in_review" });
    await fetchFeedback();
  };

  const updateAppointmentStatus = async (id: number, status: AppointmentStatus) => {
    await apiClient.patch(`/appointments/${id}`, { status });
    await fetchAppointments();
  };

  const upcomingAppointments = appointments.filter((appointment) => appointment.status !== "completed" && appointment.status !== "canceled");
  const historyAppointments = appointments.filter((appointment) => appointment.status === "completed" || appointment.status === "canceled");
  const visibleAppointments = appointmentView === "active" ? upcomingAppointments : historyAppointments;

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
        <MetricCard
          title="Upcoming appointments"
          value={appointments.length}
          subtitle="Scheduled clinician consults"
          accent={appointments.length > 0 ? "primary" : "success"}
        />
      </section>

      <section className="card" style={{ display: "grid", gap: "1rem" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0 }}>Voice of the Patient</h2>
            <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>
              Sentiment scores highlight positive or at-risk experiences that require clinician outreach.
            </p>
          </div>
          <button onClick={fetchFeedback} style={refreshButton} disabled={isFeedbackLoading}>
            {isFeedbackLoading ? "Refreshing..." : "Refresh"}
          </button>
        </header>
        {feedbackItems.length === 0 ? (
          <p>All caught up! No patient feedback requires review.</p>
        ) : (
          <div className="grid" style={scrollGrid}>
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

      <section className="card" style={{ display: "grid", gap: "1rem" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0 }}>Clinician Appointments</h2>
            <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>
              Confirm or close the consults patients scheduled from their portal.
            </p>
          </div>
          <button onClick={fetchAppointments} style={refreshButton} disabled={isAppointmentLoading}>
            {isAppointmentLoading ? "Refreshing..." : "Refresh"}
          </button>
        </header>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
          <strong>Viewing:</strong>
          <div style={{ display: "flex", gap: "0.25rem" }}>
            <button onClick={() => setAppointmentView("active")} style={appointmentView === "active" ? tabActive : tabInactive}>
              Active
            </button>
            <button onClick={() => setAppointmentView("history")} style={appointmentView === "history" ? tabActive : tabInactive}>
              History
            </button>
          </div>
        </div>
        {visibleAppointments.length === 0 ? (
          <p>{appointmentView === "active" ? "No pending appointments for your list." : "No historical appointments yet."}</p>
        ) : (
          <div className="grid" style={scrollGrid}>
            {visibleAppointments.map((appointment) => (
              <article
                key={appointment.id}
                style={{
                  border: "1px solid #d6def0",
                  borderRadius: "16px",
                  padding: "1rem",
                  background: "#fff",
                  display: "grid",
                  gap: "0.5rem"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <strong>{appointment.patient_name ?? "Patient"}</strong>
                    <div style={{ color: "#64748b", fontSize: "0.85rem" }}>
                      {new Date(appointment.scheduled_for).toLocaleString()}
                    </div>
                  </div>
                  <StatusPill value={appointment.status} />
                </div>
                <p style={{ margin: 0, color: "#475569" }}>{appointment.reason}</p>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {appointment.status === "requested" && (
                    <button style={appointmentButton} onClick={() => updateAppointmentStatus(appointment.id, "confirmed")}>
                      Confirm
                    </button>
                  )}
                  {appointment.status !== "completed" && appointment.status !== "canceled" && (
                    <button style={{ ...appointmentButton, background: "#059669" }} onClick={() => updateAppointmentStatus(appointment.id, "completed")}>
                      Complete
                    </button>
                  )}
                  {appointment.status !== "canceled" && appointment.status !== "completed" && (
                    <button style={{ ...appointmentButton, background: "#b91c1c" }} onClick={() => updateAppointmentStatus(appointment.id, "canceled")}>
                      Cancel
                    </button>
                  )}
                </div>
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

const appointmentButton: React.CSSProperties = {
  border: "none",
  borderRadius: "12px",
  padding: "0.5rem 0.85rem",
  background: "#1F5AFF",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer"
};

const refreshButton: React.CSSProperties = {
  ...actionButton,
  background: "#1F5AFF"
};

const tabActive: React.CSSProperties = {
  border: "none",
  borderRadius: "999px",
  background: "#1F5AFF",
  color: "#fff",
  padding: "0.35rem 0.9rem",
  fontWeight: 600,
  cursor: "pointer"
};

const tabInactive: React.CSSProperties = {
  ...tabActive,
  background: "#e2e8f0",
  color: "#0f172a"
};

const scrollGrid: React.CSSProperties = {
  display: "grid",
  gap: "0.75rem",
  maxHeight: "520px",
  overflowY: "auto",
  paddingRight: "0.25rem"
};
