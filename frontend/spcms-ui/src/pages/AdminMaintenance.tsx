import { useCallback, useEffect, useState } from "react";

import apiClient from "../api/client";
import { StatusPill } from "../components/StatusPill";

interface NurseCallRecord {
  id: number;
  patient_name?: string;
  status: string;
  priority: string;
  message: string;
  created_at: string;
}

interface AppointmentRecord {
  id: number;
  patient_name?: string;
  clinician_name?: string;
  scheduled_for: string;
  status: string;
  reason: string;
}

export default function AdminMaintenance() {
  const [nurseCalls, setNurseCalls] = useState<NurseCallRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [callResponse, appointmentResponse] = await Promise.all([
        apiClient.get("/nurse-calls/admin"),
        apiClient.get("/appointments/admin")
      ]);
      setNurseCalls(callResponse.data);
      setAppointments(appointmentResponse.data);
    } catch (err) {
      console.error(err);
      setError("Unable to load maintenance data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const deleteCall = async (id: number) => {
    if (!window.confirm("Delete this nurse call record? This cannot be undone.")) return;
    await apiClient.delete(`/nurse-calls/${id}`);
    await fetchRecords();
  };

  const deleteAppointment = async (id: number) => {
    if (!window.confirm("Delete this appointment record?")) return;
    await apiClient.delete(`/appointments/${id}`);
    await fetchRecords();
  };

  return (
    <div className="grid" style={{ gap: "1.5rem" }}>
      <header>
        <h2 style={{ margin: 0 }}>Operational maintenance</h2>
        <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>
          Admins can inspect or purge stale nurse call and appointment data for testing.
        </p>
      </header>

      {error && <div className="pill danger">{error}</div>}

      <button
        type="button"
        onClick={fetchRecords}
        disabled={isLoading}
        style={{ width: "fit-content", ...refreshButton }}
      >
        {isLoading ? "Refreshing..." : "Refresh data"}
      </button>

      <section className="card" style={{ display: "grid", gap: "0.75rem" }}>
        <header>
          <h3 style={{ margin: 0 }}>Nurse call records</h3>
          <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>
            Includes every call regardless of state. Cleared items disappear from patient/nurse views.
          </p>
        </header>
        <div className="grid" style={scrollGridLarge}>
          {nurseCalls.length === 0 ? (
            <p>No nurse call records.</p>
          ) : (
            nurseCalls.map((call) => (
              <article key={`call-${call.id}`} style={cardArticle}>
                <header style={cardHeader}>
                  <div>
                    <strong>
                      Call #{call.id} · {call.patient_name ?? "Unknown patient"}
                    </strong>
                    <div style={timestamp}>{new Date(call.created_at).toLocaleString()}</div>
                  </div>
                  <StatusPill value={call.status} />
                </header>
                <p style={{ margin: 0, color: "#475569" }}>{call.message}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.9rem" }}>
                  <span className={`pill ${call.priority === "emergent" ? "danger" : "warning"}`}>{call.priority.toUpperCase()}</span>
                  <button style={dangerButton} onClick={() => deleteCall(call.id)}>
                    Delete
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="card" style={{ display: "grid", gap: "0.75rem" }}>
        <header>
          <h3 style={{ margin: 0 }}>Appointment records</h3>
          <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>
            Remove ad-hoc appointments to reset demo data or troubleshoot.
          </p>
        </header>
        <div className="grid" style={scrollGridLarge}>
          {appointments.length === 0 ? (
            <p>No appointments on file.</p>
          ) : (
            appointments.map((appointment) => (
              <article key={`appt-${appointment.id}`} style={cardArticle}>
                <header style={cardHeader}>
                  <div>
                    <strong>
                      {appointment.patient_name ?? "Patient"} with {appointment.clinician_name ?? "Clinician"}
                    </strong>
                    <div style={timestamp}>{new Date(appointment.scheduled_for).toLocaleString()}</div>
                  </div>
                  <StatusPill value={appointment.status} />
                </header>
                <p style={{ margin: 0, color: "#475569" }}>{appointment.reason}</p>
                <button style={dangerButton} onClick={() => deleteAppointment(appointment.id)}>
                  Delete
                </button>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

const refreshButton: React.CSSProperties = {
  border: "none",
  borderRadius: "12px",
  background: "#1F5AFF",
  color: "#fff",
  padding: "0.55rem 1rem",
  fontWeight: 600,
  cursor: "pointer"
};

const scrollGridLarge: React.CSSProperties = {
  display: "grid",
  gap: "0.75rem",
  maxHeight: "440px",
  overflowY: "auto",
  paddingRight: "0.25rem"
};

const cardArticle: React.CSSProperties = {
  border: "1px solid #d6def0",
  borderRadius: "16px",
  padding: "1rem",
  background: "#fdfdff",
  display: "grid",
  gap: "0.6rem"
};

const cardHeader: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const timestamp: React.CSSProperties = {
  color: "#64748b",
  fontSize: "0.85rem"
};

const dangerButton: React.CSSProperties = {
  border: "none",
  borderRadius: "10px",
  padding: "0.45rem 0.9rem",
  background: "#b91c1c",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer",
  alignSelf: "flex-end",
  justifySelf: "flex-end"
};
