import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import apiClient from "../api/client";
import { MetricCard } from "../components/MetricCard";
import { StatusPill } from "../components/StatusPill";

interface NurseCall {
  id: number;
  patient_name?: string;
  priority: string;
  status: "open" | "acknowledged" | "escalated" | "resolved";
  created_at: string;
  message: string;
}

interface ClinicianSummary {
  id: number;
  display_name: string;
  is_active: boolean;
}

export default function NurseCommand() {
  const [calls, setCalls] = useState<NurseCall[]>([]);
  const [clinicians, setClinicians] = useState<ClinicianSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [escalateContext, setEscalateContext] = useState<{ callId: number; clinicianId: number | null } | null>(null);

  const fetchCalls = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get("/nurse-calls", {
        params: { statuses: ["open", "acknowledged", "escalated", "resolved"] }
      });
      setCalls(response.data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCalls();
    const id = setInterval(fetchCalls, 10000);
    return () => clearInterval(id);
  }, [fetchCalls]);

  useEffect(() => {
    (async () => {
      try {
        const response = await apiClient.get("/users/clinicians");
        setClinicians(response.data.filter((entry: ClinicianSummary) => entry.is_active));
      } catch (error) {
        console.warn("Unable to load clinician directory", error);
      }
    })();
  }, []);

  const acknowledge = async (id: number) => {
    await apiClient.post(`/nurse-calls/${id}/acknowledge`);
    await fetchCalls();
  };

  const resolve = async (id: number) => {
    const note = window.prompt("Resolution note (optional)") ?? "";
    await apiClient.post(`/nurse-calls/${id}/resolve`, { resolution_note: note });
    await fetchCalls();
  };

  const openEscalateModal = (id: number) => {
    if (clinicians.length === 0) {
      window.alert("No clinicians are available for escalation right now.");
      return;
    }
    setEscalateContext({ callId: id, clinicianId: clinicians[0]?.id ?? null });
  };

  const submitEscalation = async (event: FormEvent) => {
    event.preventDefault();
    if (!escalateContext || !escalateContext.clinicianId) return;
    const clinician = clinicians.find((item) => item.id === escalateContext.clinicianId);
    const target = clinician?.display_name ?? "Clinician";
    await apiClient.post(`/nurse-calls/${escalateContext.callId}/escalate`, { target });
    setEscalateContext(null);
    await fetchCalls();
  };

  const intakeCalls = useMemo(() => calls.filter((call) => call.status === "open"), [calls]);
  const progressingCalls = useMemo(
    () => calls.filter((call) => call.status === "acknowledged" || call.status === "escalated"),
    [calls]
  );
  const historyCalls = useMemo(() => calls.filter((call) => call.status === "resolved"), [calls]);

  const activeCount = intakeCalls.length + progressingCalls.length;
  const emergentCount = progressingCalls.filter((call) => call.priority === "emergent").length;

  const progressingSorted = useMemo(
    () =>
      [...progressingCalls].sort((a, b) => {
        if (a.status === b.status) return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        return a.status === "escalated" ? -1 : 1;
      }),
    [progressingCalls]
  );

  return (
    <div className="grid" style={{ gap: "2rem" }}>
      <section className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        <MetricCard
          title="Active Requests"
          value={activeCount}
          subtitle="Calls requiring action"
          accent={activeCount > 0 ? "warning" : "success"}
        />
        <MetricCard
          title="Escalations & critical"
          value={emergentCount}
          subtitle="High risk or escalated cases"
          accent="danger"
        />
        <MetricCard title="Refresh cadence" value="10 seconds" subtitle="Auto-refresh interval for monitoring" />
      </section>

      <section className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
        <div className="card" style={{ display: "grid", gap: "0.9rem" }}>
          <header>
            <h3 style={{ margin: 0 }}>New intake</h3>
            <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>Open calls awaiting triage.</p>
          </header>
          <div className="grid" style={scrollGrid}>
            {intakeCalls.length === 0 ? (
              <p>No new calls.</p>
            ) : (
              intakeCalls.map((call) => (
                <article key={call.id} style={cardArticle}>
                  <header style={cardHeader}>
                    <div>
                      <strong>
                        Call #{call.id} · {call.patient_name ?? "Unassigned"}
                      </strong>
                      <div style={timestamp}>{new Date(call.created_at).toLocaleString()}</div>
                    </div>
                    <span className={`pill ${call.priority === "emergent" ? "danger" : "warning"}`}>{call.priority.toUpperCase()}</span>
                  </header>
                  <p style={{ margin: 0, color: "#475569" }}>{call.message}</p>
                  <button style={actionButton} onClick={() => acknowledge(call.id)}>
                    Accept & acknowledge
                  </button>
                </article>
              ))
            )}
          </div>
        </div>

        <div className="card" style={{ display: "grid", gap: "0.9rem" }}>
          <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3 style={{ margin: 0 }}>In progress</h3>
              <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>Acknowledged or escalated cases.</p>
            </div>
            <button onClick={fetchCalls} style={refreshButton} disabled={isLoading}>
              {isLoading ? "Refreshing..." : "Refresh"}
            </button>
          </header>
          <div className="grid" style={scrollGrid}>
            {progressingSorted.length === 0 ? (
              <p>No active follow-ups.</p>
            ) : (
              progressingSorted.map((call) => (
                <article key={call.id} style={cardArticle}>
                  <header style={cardHeader}>
                    <div>
                      <strong>
                        Call #{call.id} · {call.patient_name ?? "Unassigned"}
                      </strong>
                      <div style={timestamp}>{new Date(call.created_at).toLocaleString()}</div>
                    </div>
                    <StatusPill value={call.status} />
                  </header>
                  <p style={{ margin: 0, color: "#475569" }}>{call.message}</p>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button style={{ ...actionButton, background: "#b91c1c" }} onClick={() => openEscalateModal(call.id)}>
                      Escalate to clinician
                    </button>
                    <button style={{ ...actionButton, background: "#059669" }} onClick={() => resolve(call.id)}>
                      Resolve
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>

        <div className="card" style={{ display: "grid", gap: "0.9rem" }}>
          <header>
            <h3 style={{ margin: 0 }}>Resolved archive</h3>
            <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>Completed calls stay here for traceability.</p>
          </header>
          <div className="grid" style={scrollGrid}>
            {historyCalls.length === 0 ? (
              <p>No resolved calls yet.</p>
            ) : (
              historyCalls.map((call) => (
                <article key={call.id} style={cardArticle}>
                  <header style={cardHeader}>
                    <div>
                      <strong>
                        Call #{call.id} · {call.patient_name ?? "Unassigned"}
                      </strong>
                      <div style={timestamp}>{new Date(call.created_at).toLocaleString()}</div>
                    </div>
                    <StatusPill value={call.status} />
                  </header>
                  <p style={{ margin: 0, color: "#475569" }}>{call.message}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {escalateContext && (
        <div style={modalOverlay}>
          <form style={modalContent} onSubmit={submitEscalation}>
            <h4 style={{ marginTop: 0 }}>Escalate to clinician</h4>
            <p style={{ margin: 0, color: "#64748b" }}>Select a clinician to notify about Call #{escalateContext.callId}.</p>
            <select
              value={escalateContext.clinicianId ?? ""}
              onChange={(event) => setEscalateContext((prev) => (prev ? { ...prev, clinicianId: Number(event.target.value) } : prev))}
              style={selectStyle}
              required
            >
              <option value="" disabled>
                Choose clinician
              </option>
              {clinicians.map((clinician) => (
                <option key={clinician.id} value={clinician.id}>
                  {clinician.display_name}
                </option>
              ))}
            </select>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <button type="button" style={modalSecondary} onClick={() => setEscalateContext(null)}>
                Cancel
              </button>
              <button type="submit" style={modalPrimary}>
                Send escalation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const actionButton: React.CSSProperties = {
  border: "none",
  borderRadius: "12px",
  padding: "0.6rem 1rem",
  background: "#1F5AFF",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer"
};

const refreshButton: React.CSSProperties = {
  ...actionButton,
  background: "#0f172a"
};

const scrollGrid: React.CSSProperties = {
  display: "grid",
  gap: "0.75rem",
  maxHeight: "420px",
  overflowY: "auto",
  paddingRight: "0.25rem"
};

const cardArticle: React.CSSProperties = {
  border: "1px solid #d6def0",
  borderRadius: "16px",
  padding: "1rem",
  background: "#fdfdff",
  display: "grid",
  gap: "0.65rem"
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

const selectStyle: React.CSSProperties = {
  borderRadius: "10px",
  border: "1px solid #cbd5f5",
  padding: "0.5rem",
  fontSize: "1rem"
};

const modalOverlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(15, 23, 42, 0.45)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 999
};

const modalContent: React.CSSProperties = {
  background: "#fff",
  borderRadius: "16px",
  padding: "1.5rem",
  width: "min(420px, 90vw)",
  display: "grid",
  gap: "1rem",
  boxShadow: "0 20px 45px rgba(15, 23, 42, 0.2)"
};

const modalPrimary: React.CSSProperties = {
  ...actionButton,
  padding: "0.5rem 1rem"
};

const modalSecondary: React.CSSProperties = {
  ...actionButton,
  background: "#e2e8f0",
  color: "#0f172a",
  padding: "0.5rem 1rem"
};
