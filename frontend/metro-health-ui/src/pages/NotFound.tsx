import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div style={{ textAlign: "center", marginTop: "4rem" }}>
      <h1>We couldn&apos;t locate that workspace.</h1>
      <p style={{ color: "#64748b" }}>Use the navigation above or head back to your landing page.</p>
      <Link to="/" style={{ color: "#1F5AFF", fontWeight: 600 }}>
        Return home
      </Link>
    </div>
  );
}
