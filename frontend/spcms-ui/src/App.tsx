import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./hooks/useAuth";
import AdminMaintenance from "./pages/AdminMaintenance";
import AdminUsers from "./pages/AdminUsers";
import ClinicalInsights from "./pages/ClinicalInsights";
import LoginPage from "./pages/LoginPage";
import NotFound from "./pages/NotFound";
import NurseCommand from "./pages/NurseCommand";
import PatientPortal from "./pages/PatientPortal";
import ProfilePage from "./pages/ProfilePage";

function LandingRedirect() {
  const { role } = useAuth();
  if (role === "nurse") return <Navigate to="/nurse" replace />;
  if (role === "clinician") return <Navigate to="/clinical" replace />;
  return <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route
          index
          element={
            <ProtectedRoute allowedRoles={["patient", "admin"]}>
              <PatientPortal />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nurse"
          element={
            <ProtectedRoute allowedRoles={["nurse", "admin"]}>
              <NurseCommand />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clinical"
          element={
            <ProtectedRoute allowedRoles={["clinician"]}>
              <ClinicalInsights />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={["patient", "nurse", "clinician", "admin"]}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/operations"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminMaintenance />
            </ProtectedRoute>
          }
        />
        <Route path="/home" element={<LandingRedirect />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
