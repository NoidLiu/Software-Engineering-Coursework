import { FormEvent, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
  const { login, isAuthenticated, role, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectAfterLogin = () => {
    if (role === "patient") return "/";
    if (role === "nurse") return "/nurse";
    if (role === "clinician") return "/clinical";
    return "/";
  };

  useEffect(() => {
    if (isAuthenticated && role) {
      const from = (location.state as { from?: Location })?.from;
      navigate(from?.pathname ?? redirectAfterLogin(), { replace: true });
    }
  }, [isAuthenticated, role, navigate, location.state]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await login(username, password);
    } catch (err) {
      setError("Unable to sign in. Verify credentials or try again.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "70vh" }}>
      <form
        className="card"
        style={{ width: "100%", maxWidth: "420px", display: "grid", gap: "1rem" }}
        onSubmit={handleSubmit}
      >
        <header>
          <h2 style={{ margin: 0 }}>Metro Health Secure Login</h2>
          <p style={{ margin: "0.5rem 0 0", color: "#60708b" }}>
            Use the role-based credentials shared for Assignment 4.
          </p>
        </header>

        <label style={{ display: "grid", gap: "0.35rem" }}>
          <span>Username</span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
            placeholder="patient.alvarez"
            style={inputStyle}
          />
        </label>

        <label style={{ display: "grid", gap: "0.35rem" }}>
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            placeholder="Your secure password"
            style={inputStyle}
          />
        </label>

        {error && <div className="pill danger">{error}</div>}

        <button
          type="submit"
          disabled={isSubmitting || isLoading}
          style={{
            padding: "0.75rem",
            borderRadius: "12px",
            background: "#1F5AFF",
            color: "#fff",
            border: "none",
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          {isSubmitting ? "Verifying..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "0.75rem",
  borderRadius: "12px",
  border: "1px solid #cbd5f5",
  fontSize: "1rem"
};
