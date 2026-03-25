import {
  BookOpen,
  CreditCard,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { AdminPage } from "../App";
import AdminDashboard from "../pages/admin/Dashboard";
import AdminFees from "../pages/admin/Fees";
import AdminGrades from "../pages/admin/Grades";
import StudentsPage from "../pages/admin/Students";
import UserManagement from "../pages/admin/UserManagement";
import Header from "./Header";
import Sidebar from "./Sidebar";

interface Props {
  currentPage: AdminPage;
  onNavigate: (page: AdminPage) => void;
}

const links = [
  {
    label: "Dashboard",
    value: "dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  { label: "Students", value: "students", icon: <Users className="h-4 w-4" /> },
  { label: "Grades", value: "grades", icon: <BookOpen className="h-4 w-4" /> },
  { label: "Fees", value: "fees", icon: <CreditCard className="h-4 w-4" /> },
  {
    label: "User Management",
    value: "users",
    icon: <ShieldCheck className="h-4 w-4" />,
  },
];

export default function AdminLayout({ currentPage, onNavigate }: Props) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar
        links={links}
        currentPage={currentPage}
        onNavigate={(p) => onNavigate(p as AdminPage)}
      />
      <main className="ml-60 pt-16 min-h-screen">
        <div className="p-6">
          {currentPage === "dashboard" && (
            <AdminDashboard onNavigate={onNavigate} />
          )}
          {currentPage === "students" && <StudentsPage />}
          {currentPage === "grades" && <AdminGrades />}
          {currentPage === "fees" && <AdminFees />}
          {currentPage === "users" && <UserManagement />}
        </div>
        <footer className="px-6 py-4 border-t border-border text-xs text-muted-foreground flex justify-between">
          <span>Magomano Secondary School — Admin Panel</span>
          <span>
            Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              className="text-primary hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              caffeine.ai
            </a>
          </span>
        </footer>
      </main>
    </div>
  );
}
