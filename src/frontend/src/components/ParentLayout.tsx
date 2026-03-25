import { BookOpen, CreditCard, LayoutDashboard, Users } from "lucide-react";
import type { ParentPage } from "../App";
import ParentDashboard from "../pages/parent/Dashboard";
import FeeStatus from "../pages/parent/FeeStatus";
import GradesReports from "../pages/parent/GradesReports";
import MyChildren from "../pages/parent/MyChildren";
import ClaimAdminDialog from "./ClaimAdminDialog";
import Header from "./Header";
import Sidebar from "./Sidebar";

interface Props {
  currentPage: ParentPage;
  onNavigate: (page: ParentPage) => void;
}

const links = [
  {
    label: "Dashboard",
    value: "dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "My Children",
    value: "my-children",
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: "Grades & Reports",
    value: "grades",
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    label: "Fee Status",
    value: "fees",
    icon: <CreditCard className="h-4 w-4" />,
  },
];

export default function ParentLayout({ currentPage, onNavigate }: Props) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar
        links={links}
        currentPage={currentPage}
        onNavigate={(p) => onNavigate(p as ParentPage)}
      />
      <main className="ml-60 pt-16 min-h-screen">
        <div className="p-6">
          {currentPage === "dashboard" && (
            <ParentDashboard onNavigate={onNavigate} />
          )}
          {currentPage === "my-children" && <MyChildren />}
          {currentPage === "grades" && <GradesReports />}
          {currentPage === "fees" && <FeeStatus />}
        </div>
        <ClaimAdminDialog />
        <footer className="px-6 py-4 border-t border-border text-xs text-muted-foreground flex justify-between">
          <span>Magomano Secondary School — Nairobi, Kenya</span>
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
