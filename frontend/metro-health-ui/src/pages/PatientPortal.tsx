import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import apiClient from "../api/client";
import { MetricCard } from "../components/MetricCard";
import { StatusPill } from "../components/StatusPill";
import { useAuth } from "../hooks/useAuth";

interface PatientSummary {
  id: number;
  preferred_name: string;
  room_number: string;
  risk_level: string;
}

interface NurseCall {
  id: number;
  status: string;
  priority: string;
  message: string;
  created_at: string;
}

interface ProfilePayload {
  preferences?: Record<string, unknown>;
  notification_channels?: string[];
}

export default function PatientPortal() {
  const { user } = useAuth();
  const isPatient = user?.role === "patient";
  const [summary, setSummary] = useState<PatientSummary | null>(null);
  const [profile, setProfile] = useState<ProfilePayload | null>(null);
  const [calls, setCalls] = useState<NurseCall[]>([]);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [callMessage, setCallMessage] = useState("");
  const [callPriority, setCallPriority] = useState("routine");
  const [callCategory, setCallCategory] = useState("other");
  const [isSubmittingCall, setIsSubmittingCall] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  const loadOverview = useCallback(async () => {
    const [patientResponse, profileResponse] = await Promise.all([
      apiClient.get("/patients/me"),
      apiClient.get("/profiles/me")
    ]);
    setSummary(patientResponse.data);
    setProfile(profileResponse.data);
  }, []);

  const loadCalls = useCallback(async () => {
    if (!isPatient) {
      setCalls([]);
      return;
    }
    try {
      const response = await apiClient.get("/nurse-calls/mine");
      setCalls(response.data);
    } catch (error) {
      console.warn("Patient call history unavailable", error);
      setCalls([]);
    }
  }, [isPatient]);

  useEffect(() => {
    loadOverview();
    loadCalls();
  }, [loadOverview, loadCalls]);

  const openCalls = useMemo(
    () => calls.filter((call) => call.status !== "resolved"),
    [calls]
  );

  const handleSubmitCall = async (event: FormEvent) => {
    event.preventDefault();
    if (!summary || !isPatient) return;
    setIsSubmittingCall(true);
    try {
      await apiClient.post("/nurse-calls", {
        patient_id: summary.id,
        priority: callPriority,
        category: callCategory,
        message: callMessage
      });
      setCallMessage("");
      await loadCalls();
    } finally {
      setIsSubmittingCall(false);
    }
  };

  const handleSubmitFeedback = async (event: FormEvent) => {
    event.preventDefault();
    if (!summary) return;
    setIsSubmittingFeedback(true);
    try {
      await apiClient.post("/feedback", {
        patient_id: summary.id,
        rating: feedbackRating,
        comment: feedbackMessage
      });
      setFeedbackMessage("");
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="grid" style={{ gap: "2rem" }}>
      <section className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        <MetricCard
          title="Care Team Channel"
          subtitle={`Alerts route to ${profile?.notification_channels?.join(", ") ?? "nurse station"}`}
          value={summary?.room_number ?? "Loading"}
        />
        {isPatient && (
          <MetricCard
            title="Current Call Queue"
            value={openCalls.length}
            subtitle="Open or acknowledged requests in progress"
            accent={openCalls.length > 0 ? "warning" : "success"}
          />
        )}
        <MetricCard
          title="Risk Level"
          value={summary?.risk_level ?? "Unknown"}
          subtitle="Used to prioritize escalations"
          accent="warning"
        />
      </section>

      {isPatient && (
        <>
          <section className="card" style={{ display: "grid", gap: "1.25rem" }}>
            <header>
              <h2 style={{ margin: 0 }}>Request Nurse Support</h2>
              <p style={{ margin: "0.4rem 0 0", color: "#5f6c83" }}>
                Your request routes instantly to the nurse command center with real-time tracking.
              </p>
            </header>
            <form className="grid" style={{ gap: "1rem" }} onSubmit={handleSubmitCall}>
              <div style={{ display: "grid", gap: "0.5rem" }}>
                <label>Reason for request</label>
                <select
                  value={callCategory}
                  onChange={(event) => setCallCategory(event.target.value)}
                  style={selectStyle}
                >
                  <option value="assistance">General assistance</option>
                  <option value="medication">Medication</option>
                  <option value="pain">Pain management</option>
                  <option value="safety">Safety or fall risk</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div style={{ display: "grid", gap: "0.5rem" }}>
                <label>Priority</label>
                <select
                  value={callPriority}
                  onChange={(event) => setCallPriority(event.target.value)}
                  style={selectStyle}
                >
                  <option value="routine">Routine</option>
                  <option value="urgent">Urgent</option>
                  <option value="emergent">Emergent</option>
                </select>
              </div>
              <div style={{ display: "grid", gap: "0.5rem" }}>
                <label>Details (visible to nursing staff)</label>
                <textarea
                  value={callMessage}
                  onChange={(event) => setCallMessage(event.target.value)}
                  required
                  rows={3}
                  style={textareaStyle}
                  placeholder="Describe what you need help with..."
                />
              </div>
              <button type="submit" disabled={isSubmittingCall} style={primaryButton}>
                {isSubmittingCall ? "Sending..." : "Alert Nurse"}
              </button>
            </form>
          </section>

          <section className="card" style={{ display: "grid", gap: "1rem" }}>
            <header>
              <h3 style={{ margin: 0 }}>Active Calls</h3>
              <p style={{ margin: "0.4rem 0 0", color: "#5f6c83" }}>
                Status updates refresh automatically; escalate to staff at any time via bedside device.
              </p>
            </header>
            {calls.length === 0 ? (
              <p>No active requests. You're all caught up!</p>
            ) : (
              <div className="grid" style={{ gap: "0.75rem" }}>
                {calls.map((call) => (
                  <div
                    key={call.id}
                    style={{
                      border: "1px solid #d9e2f1",
                      borderRadius: "14px",
                      padding: "0.9rem 1rem",
                      display: "grid",
                      gap: "0.4rem",
                      background: "#f8fafc"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong>Call #{call.id}</strong>
                      <StatusPill value={call.status} />
                    </div>
                    <span style={{ fontSize: "0.9rem", color: "#475569" }}>{call.message}</span>
                    <small style={{ color: "#7b8797" }}>
                      {new Date(call.created_at).toLocaleString()} - Priority {call.priority.toUpperCase()}
                    </small>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}


      <section className="card" style={{ display: "grid", gap: "1rem" }}>
        <header>
          <h3 style={{ margin: 0 }}>Share Feedback</h3>
          <p style={{ margin: "0.4rem 0 0", color: "#5f6c83" }}>
            Comments route to the clinician experience hub for rapid service recovery.
          </p>
        </header>
        <form className="grid" style={{ gap: "1rem" }} onSubmit={handleSubmitFeedback}>
          <label style={{ display: "grid", gap: "0.5rem" }}>
            <span>Rating</span>
            <input
              type="range"
              min={1}
              max={5}
              value={feedbackRating}
              onChange={(event) => setFeedbackRating(Number(event.target.value))}
            />
            <span style={{ color: "#1F5AFF", fontWeight: 600 }}>{feedbackRating} / 5</span>
          </label>
          <label style={{ display: "grid", gap: "0.5rem" }}>
            <span>Comment</span>
            <textarea
              rows={3}
              value={feedbackMessage}
              onChange={(event) => setFeedbackMessage(event.target.value)}
              placeholder="Tell us how the staff is supporting you..."
              style={textareaStyle}
              required
            />
          </label>
          <button type="submit" disabled={isSubmittingFeedback} style={secondaryButton}>
            {isSubmittingFeedback ? "Submitting..." : "Send Feedback"}
          </button>
        </form>
      </section>
    </div>
  );
}

const selectStyle: React.CSSProperties = {
  borderRadius: "12px",
  padding: "0.65rem",
  border: "1px solid #d6def0",
  fontSize: "1rem"
};

const textareaStyle: React.CSSProperties = {
  borderRadius: "12px",
  padding: "0.75rem",
  border: "1px solid #d6def0",
  fontSize: "1rem"
};

const primaryButton: React.CSSProperties = {
  border: "none",
  borderRadius: "14px",
  background: "#1F5AFF",
  color: "#fff",
  padding: "0.85rem",
  fontSize: "1rem",
  fontWeight: 600,
  cursor: "pointer"
};

const secondaryButton: React.CSSProperties = {
  ...primaryButton,
  background: "#0f172a"
};
