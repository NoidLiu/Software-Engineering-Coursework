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

interface Appointment {
  id: number;
  clinician_id: number;
  clinician_name?: string;
  scheduled_for: string;
  reason: string;
  status: string;
}

interface ClinicianSummary {
  id: number;
  display_name: string;
  is_active: boolean;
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
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clinicians, setClinicians] = useState<ClinicianSummary[]>([]);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [callMessage, setCallMessage] = useState("");
  const [callPriority, setCallPriority] = useState("routine");
  const [callCategory, setCallCategory] = useState("other");
  const [appointmentClinicianId, setAppointmentClinicianId] = useState<number | null>(null);
  const [appointmentDateTime, setAppointmentDateTime] = useState("");
  const [appointmentReason, setAppointmentReason] = useState("");
  const [appointmentError, setAppointmentError] = useState<string | null>(null);
  const [isSubmittingCall, setIsSubmittingCall] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [isSubmittingAppointment, setIsSubmittingAppointment] = useState(false);

  const loadOverview = useCallback(async () => {
    const [patientResponse, profileResponse] = await Promise.all([apiClient.get("/patients/me"), apiClient.get("/profiles/me")]);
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

  const loadAppointments = useCallback(async () => {
    if (!isPatient) {
      setAppointments([]);
      return;
    }
    try {
      const response = await apiClient.get("/appointments/mine");
      setAppointments(response.data);
    } catch (error) {
      console.warn("Unable to load appointments", error);
      setAppointments([]);
    }
  }, [isPatient]);

  const loadClinicians = useCallback(async () => {
    if (!isPatient) {
      setClinicians([]);
      return;
    }
    try {
      const response = await apiClient.get("/users/clinicians");
      const active = response.data.filter((entry: ClinicianSummary) => entry.is_active);
      setClinicians(active);
      setAppointmentClinicianId((current) => current ?? (active[0]?.id ?? null));
    } catch (error) {
      console.warn("Unable to load clinicians", error);
      setClinicians([]);
    }
  }, [isPatient]);

  useEffect(() => {
    loadOverview();
    loadCalls();
  }, [loadOverview, loadCalls]);

  useEffect(() => {
    loadAppointments();
    loadClinicians();
  }, [loadAppointments, loadClinicians]);

  const openCalls = useMemo(() => calls.filter((call) => call.status !== "resolved"), [calls]);
  const resolvedCalls = useMemo(() => calls.filter((call) => call.status === "resolved"), [calls]);

  const upcomingAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.status !== "completed" && appointment.status !== "canceled"),
    [appointments]
  );
  const pastAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.status === "completed" || appointment.status === "canceled"),
    [appointments]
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

  const handleSubmitAppointment = async (event: FormEvent) => {
    event.preventDefault();
    if (!appointmentClinicianId || !appointmentDateTime) {
      setAppointmentError("Select a clinician and time before submitting.");
      return;
    }
    setAppointmentError(null);
    setIsSubmittingAppointment(true);
    try {
      await apiClient.post("/appointments", {
        clinician_id: appointmentClinicianId,
        scheduled_for: new Date(appointmentDateTime).toISOString(),
        reason: appointmentReason || "General consultation"
      });
      setAppointmentReason("");
      setAppointmentDateTime("");
      await loadAppointments();
    } catch (error) {
      console.error(error);
      setAppointmentError("Unable to schedule appointment. Try again.");
    } finally {
      setIsSubmittingAppointment(false);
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
                <select value={callCategory} onChange={(event) => setCallCategory(event.target.value)} style={selectStyle}>
                  <option value="assistance">General assistance</option>
                  <option value="medication">Medication</option>
                  <option value="pain">Pain management</option>
                  <option value="safety">Safety or fall risk</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div style={{ display: "grid", gap: "0.5rem" }}>
                <label>Priority</label>
                <select value={callPriority} onChange={(event) => setCallPriority(event.target.value)} style={selectStyle}>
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
              <div className="grid" style={scrollGrid}>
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

          {resolvedCalls.length > 0 && (
            <section className="card" style={{ display: "grid", gap: "1rem" }}>
              <header>
                <h3 style={{ margin: 0 }}>Recent call history</h3>
                <p style={{ margin: "0.4rem 0 0", color: "#5f6c83" }}>View the last resolved requests for your room.</p>
              </header>
              <div className="grid" style={scrollGrid}>
                {resolvedCalls.map((call) => (
                  <div
                    key={`h-${call.id}`}
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: "14px",
                      padding: "0.8rem 1rem",
                      display: "grid",
                      gap: "0.35rem",
                      background: "#f9fafc"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong>Call #{call.id}</strong>
                      <StatusPill value={call.status} />
                    </div>
                    <span style={{ fontSize: "0.9rem", color: "#475569" }}>{call.message}</span>
                    <small style={{ color: "#7b8797" }}>{new Date(call.created_at).toLocaleString()}</small>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="grid" style={{ gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
            <div className="card" style={{ display: "grid", gap: "1rem" }}>
              <header>
                <h3 style={{ margin: 0 }}>Book Clinician Appointment</h3>
                <p style={{ margin: "0.4rem 0 0", color: "#5f6c83" }}>
                  Send a direct consult request to the care team for medication questions or discharge planning.
                </p>
              </header>
              <form className="grid" style={{ gap: "0.75rem" }} onSubmit={handleSubmitAppointment}>
                <label style={{ display: "grid", gap: "0.4rem" }}>
                  <span>Clinician</span>
                  <select
                    value={appointmentClinicianId ?? ""}
                    onChange={(event) => setAppointmentClinicianId(Number(event.target.value))}
                    style={selectStyle}
                    required
                  >
                    <option value="" disabled>
                      Select available clinician
                    </option>
                    {clinicians.map((clinician) => (
                      <option key={clinician.id} value={clinician.id}>
                        {clinician.display_name}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={{ display: "grid", gap: "0.4rem" }}>
                  <span>Date &amp; time</span>
                  <input
                    type="datetime-local"
                    value={appointmentDateTime}
                    onChange={(event) => setAppointmentDateTime(event.target.value)}
                    style={selectStyle}
                    required
                  />
                </label>
                <label style={{ display: "grid", gap: "0.4rem" }}>
                  <span>Reason or goal</span>
                  <textarea
                    rows={3}
                    value={appointmentReason}
                    onChange={(event) => setAppointmentReason(event.target.value)}
                    style={textareaStyle}
                    placeholder="Let your clinician know what you would like to discuss"
                  />
                </label>
                {appointmentError && <div className="pill danger">{appointmentError}</div>}
                <button type="submit" style={primaryButton} disabled={isSubmittingAppointment}>
                  {isSubmittingAppointment ? "Sending..." : "Request Appointment"}
                </button>
              </form>
            </div>

            <div className="card" style={{ display: "grid", gap: "0.9rem" }}>
              <header>
                <h3 style={{ margin: 0 }}>Upcoming appointments</h3>
                <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>
                  Clinician confirmations post here. Ask your nurse if you need to adjust times.
                </p>
              </header>
              {upcomingAppointments.length === 0 ? (
                <p style={{ margin: 0 }}>No scheduled visits yet.</p>
              ) : (
                <div className="grid" style={scrollGrid}>
                  {upcomingAppointments.map((appointment) => (
                    <article
                      key={appointment.id}
                      style={{
                        border: "1px solid #d9e2f1",
                        borderRadius: "14px",
                        padding: "0.9rem 1rem",
                        background: "#fdfdff",
                        display: "grid",
                        gap: "0.4rem"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <strong>{appointment.clinician_name ?? "Clinician TBD"}</strong>
                        <StatusPill value={appointment.status} />
                      </div>
                      <span style={{ fontSize: "0.9rem", color: "#475569" }}>{appointment.reason}</span>
                      <small style={{ color: "#7b8797" }}>{new Date(appointment.scheduled_for).toLocaleString()}</small>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {pastAppointments.length > 0 && (
            <section className="card" style={{ display: "grid", gap: "0.9rem" }}>
              <header>
                <h3 style={{ margin: 0 }}>Recent appointment history</h3>
                <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>
                  Completed or canceled visits stay here for your reference.
                </p>
              </header>
              <div className="grid" style={scrollGrid}>
                {pastAppointments.map((appointment) => (
                  <article
                    key={`history-${appointment.id}`}
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: "14px",
                      padding: "0.9rem 1rem",
                      background: "#fdfdff",
                      display: "grid",
                      gap: "0.4rem"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong>{appointment.clinician_name ?? "Clinician TBD"}</strong>
                      <StatusPill value={appointment.status} />
                    </div>
                    <span style={{ fontSize: "0.9rem", color: "#475569" }}>{appointment.reason}</span>
                    <small style={{ color: "#7b8797" }}>{new Date(appointment.scheduled_for).toLocaleString()}</small>
                  </article>
                ))}
              </div>
            </section>
          )}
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
            <div style={ratingGroup}>
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFeedbackRating(value)}
                  style={value === feedbackRating ? ratingButtonActive : ratingButton}
                >
                  {value}
                </button>
              ))}
            </div>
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

const scrollGrid: React.CSSProperties = {
  display: "grid",
  gap: "0.75rem",
  maxHeight: "320px",
  paddingRight: "0.25rem",
  overflowY: "auto"
};

const ratingGroup: React.CSSProperties = {
  display: "flex",
  gap: "0.4rem"
};

const ratingButtonBase: React.CSSProperties = {
  borderRadius: "999px",
  border: "1px solid #cbd5f5",
  padding: "0.35rem 0.75rem",
  fontWeight: 600,
  cursor: "pointer",
  background: "#fff",
  color: "#1f2937"
};

const ratingButton: React.CSSProperties = {
  ...ratingButtonBase
};

const ratingButtonActive: React.CSSProperties = {
  ...ratingButtonBase,
  background: "#1F5AFF",
  color: "#fff",
  borderColor: "#1F5AFF"
};
