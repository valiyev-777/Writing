import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut } from "@clerk/clerk-react";
import LandingPage from "./pages/LandingPage";
import StudentDashboard from "./pages/StudentDashboard";
import SubmitEssay from "./pages/SubmitEssay";
import TeacherDashboard from "./pages/TeacherDashboard";
import Leaderboard from "./pages/Leaderboard";
import Profile from "./pages/Profile";
import { useUserRole } from "./lib/useUserRole";
import { Loader2 } from "lucide-react";
import { type PropsWithChildren } from "react";

function RoleGuard({
  requiredRole,
  children,
}: PropsWithChildren<{ requiredRole: "student" | "teacher" }>) {
  const { role, loading } = useUserRole();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (role !== requiredRole) {
    return (
      <Navigate
        to={role === "teacher" ? "/teacher/dashboard" : "/student/dashboard"}
        replace
      />
    );
  }

  return <>{children}</>;
}

function AppRouter() {
  const { role, loading } = useUserRole();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const defaultRoute =
    role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";

  return (
    <Routes>
      <Route
        path="/"
        element={
          <>
            <SignedOut>
              <LandingPage />
            </SignedOut>
            <SignedIn>
              <Navigate to={defaultRoute} replace />
            </SignedIn>
          </>
        }
      />

      <Route
        path="/student/dashboard"
        element={
          <SignedIn>
            <RoleGuard requiredRole="student">
              <StudentDashboard />
            </RoleGuard>
          </SignedIn>
        }
      />
      <Route
        path="/student/submit"
        element={
          <SignedIn>
            <RoleGuard requiredRole="student">
              <SubmitEssay />
            </RoleGuard>
          </SignedIn>
        }
      />
      <Route
        path="/student/leaderboard"
        element={
          <SignedIn>
            <RoleGuard requiredRole="student">
              <Leaderboard />
            </RoleGuard>
          </SignedIn>
        }
      />
      <Route
        path="/student/profile"
        element={
          <SignedIn>
            <RoleGuard requiredRole="student">
              <Profile />
            </RoleGuard>
          </SignedIn>
        }
      />

      <Route
        path="/teacher/dashboard"
        element={
          <SignedIn>
            <RoleGuard requiredRole="teacher">
              <TeacherDashboard />
            </RoleGuard>
          </SignedIn>
        }
      />
      <Route
        path="/teacher/leaderboard"
        element={
          <SignedIn>
            <RoleGuard requiredRole="teacher">
              <Leaderboard />
            </RoleGuard>
          </SignedIn>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}
