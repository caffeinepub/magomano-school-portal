import { Toaster } from "@/components/ui/sonner";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import AdminLayout from "./components/AdminLayout";
import ParentLayout from "./components/ParentLayout";
import TeacherLayout from "./components/TeacherLayout";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useIsAdmin,
  useIsTeacher,
} from "./hooks/useQueries";
import LandingPage from "./pages/LandingPage";
import ProfileSetup from "./pages/ProfileSetup";

export type ParentPage = "dashboard" | "my-children" | "grades" | "fees";
export type AdminPage = "dashboard" | "students" | "grades" | "fees" | "users";
export type TeacherPage = "grades";

export default function App() {
  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const [parentPage, setParentPage] = useState<ParentPage>("dashboard");
  const [adminPage, setAdminPage] = useState<AdminPage>("dashboard");
  const [teacherPage, setTeacherPage] = useState<TeacherPage>("grades");

  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerUserProfile();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: isTeacher, isLoading: teacherLoading } = useIsTeacher();

  const showProfileSetup =
    isAuthenticated && !profileLoading && isFetched && userProfile === null;
  const appLoading =
    isAuthenticated &&
    (profileLoading ||
      adminLoading ||
      teacherLoading ||
      loginStatus === "logging-in");

  if (!isAuthenticated) {
    return (
      <>
        <LandingPage />
        <Toaster />
      </>
    );
  }

  if (appLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground text-sm">Loading portal...</p>
        </div>
      </div>
    );
  }

  if (showProfileSetup) {
    return (
      <>
        <ProfileSetup />
        <Toaster />
      </>
    );
  }

  return (
    <>
      {isAdmin ? (
        <AdminLayout currentPage={adminPage} onNavigate={setAdminPage} />
      ) : isTeacher ? (
        <TeacherLayout currentPage={teacherPage} onNavigate={setTeacherPage} />
      ) : (
        <ParentLayout currentPage={parentPage} onNavigate={setParentPage} />
      )}
      <Toaster />
    </>
  );
}
