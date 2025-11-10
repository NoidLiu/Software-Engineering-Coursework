import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

const navLinkStyle = ({ isActive }: { isActive: boolean }) => ({
  padding: "0.75rem 1rem",
  borderRadius: "12px",
  fontWeight: 600,
  backgroundColor: isActive ? "#1F5AFF" : "transparent",
  color: isActive ? "#fff" : "#1a2c4a"
});

const roleNavItems: Record<string, Array<{ path: string; label: string }>> = {
  patient: [
    { path: "/", label: "Patient Portal" },
    { path: "/profile", label: "My Profile" }
  ],
  nurse: [
    { path: "/nurse", label: "Nurse Command Center" },
    { path: "/profile", label: "My Profile" }
  ],
  clinician: [
    { path: "/clinical", label: "Clinical Insights" },
    { path: "/profile", label: "My Profile" }
  ],
  admin: [
    { path: "/admin/users", label: "User Directory" },
    { path: "/admin/operations", label: "Operations" },
    { path: "/nurse", label: "Nurse Center" },
    { path: "/profile", label: "Directory" }
  ]
};

export default function Layout() {
  const { isAuthenticated, displayName, role, logout } = useAuth();
  const navigate = useNavigate();
  const items = role ? roleNavItems[role] ?? [] : [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f4f6fb" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1rem 2rem",
          background: "#ffffff",
          boxShadow: "0 2px 12px rgba(38, 51, 77, 0.1)"
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>

          <h1 style={{ margin: 0, fontSize: "1.35rem", color: "#1F5AFF" }}>Metro Health Command</h1>
          <span style={{ fontSize: "0.85rem", color: "#516173" }}>
            Delivering safe, real-time care coordination
          </span>
        </div>
        {isAuthenticated ? (
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div
              className="pill success"
              style={{ backgroundColor: "#edf2ff", color: "#1F5AFF", fontWeight: 500 }}
            >
              {displayName} · {role?.toUpperCase()}
            </div>
            <button
              onClick={handleLogout}
              style={{
                borderRadius: "999px",
                border: "none",
                background: "#1F5AFF",
                color: "#fff",
                padding: "0.5rem 1rem",
                cursor: "pointer"
              }}
            >
              Sign out
            </button>
          </div>
        ) : (
          <NavLink to="/login" style={{ fontWeight: 600, color: "#1F5AFF" }}>
            Sign in
          </NavLink>
        )}
      </header>
      {isAuthenticated && (
        <nav style={{ display: "flex", gap: "0.75rem", padding: "1rem 2rem" }}>
          {items.map((item) => (
            <NavLink key={item.path} to={item.path} style={navLinkStyle} end>
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
      <main style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
        <Outlet />
      </main>
    </div>
  );
}
