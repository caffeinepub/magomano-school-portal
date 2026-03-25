import { BookOpen } from "lucide-react";
import type { TeacherPage } from "../App";
import TeacherGrades from "../pages/teacher/Grades";
import ClaimAdminDialog from "./ClaimAdminDialog";
import Header from "./Header";
import Sidebar from "./Sidebar";

interface Props {
  currentPage: TeacherPage;
  onNavigate: (page: TeacherPage) => void;
}

const links = [
  { label: "Grades", value: "grades", icon: <BookOpen className="h-4 w-4" /> },
];

export default function TeacherLayout({ currentPage, onNavigate }: Props) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar
        links={links}
        currentPage={currentPage}
        onNavigate={(p) => onNavigate(p as TeacherPage)}
      />
      <main className="ml-60 pt-16 min-h-screen">
        <div className="p-6">
          {currentPage === "grades" && <TeacherGrades />}
        </div>
        <ClaimAdminDialog />
        <footer className="px-6 py-4 border-t border-border text-xs text-muted-foreground flex justify-between">
          <span>Magomano Secondary School — Teacher Portal</span>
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
