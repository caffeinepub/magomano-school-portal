import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface SidebarProps {
  links: { label: string; value: string; icon: React.ReactNode }[];
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Sidebar({
  links,
  currentPage,
  onNavigate,
}: SidebarProps) {
  const { clear } = useInternetIdentity();
  const qc = useQueryClient();

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-60 bg-sidebar flex flex-col z-40">
      <nav className="flex-1 py-4 px-3 space-y-1">
        {links.map((link) => (
          <button
            key={link.value}
            type="button"
            data-ocid={`sidebar.${link.value}.link`}
            onClick={() => onNavigate(link.value)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium transition-colors text-left",
              currentPage === link.value
                ? "bg-gold text-sidebar-primary-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            )}
          >
            <span className="w-5 h-5 flex-shrink-0">{link.icon}</span>
            {link.label}
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-sidebar-border">
        <Button
          data-ocid="sidebar.logout_button"
          onClick={handleLogout}
          variant="ghost"
          className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
