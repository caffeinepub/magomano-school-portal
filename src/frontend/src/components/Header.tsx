import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useGetCallerUserProfile } from "../hooks/useQueries";

export default function Header() {
  const { data: profile } = useGetCallerUserProfile();
  const name = profile?.name ?? "Parent";
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-primary z-50 flex items-center px-6 shadow-md">
      <div className="flex items-center gap-3 flex-1">
        <img
          src="/assets/generated/school-crest-transparent.dim_120x120.png"
          alt="MSS Crest"
          className="h-9 w-9 rounded-full"
        />
        <div>
          <p className="text-primary-foreground font-bold text-sm leading-tight">
            MAGOMANO SECONDARY SCHOOL
          </p>
          <p className="text-gold text-xs tracking-widest">PARENT PORTAL</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Avatar className="h-8 w-8 bg-sidebar-accent">
          <AvatarFallback className="bg-gold text-primary-foreground text-xs font-bold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="text-primary-foreground/90 text-sm hidden md:block">
          {name}
        </span>
      </div>
    </header>
  );
}
