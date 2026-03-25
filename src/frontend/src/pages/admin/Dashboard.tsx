import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, CreditCard, TrendingUp, Users } from "lucide-react";
import { motion } from "motion/react";
import type { AdminPage } from "../../App";
import { useAllStudents } from "../../hooks/useQueries";

interface Props {
  onNavigate: (page: AdminPage) => void;
}

export default function AdminDashboard({ onNavigate }: Props) {
  const { data: students = [], isLoading } = useAllStudents();

  const formCounts = students.reduce(
    (acc, s) => {
      const f = s.form.toString();
      acc[f] = (acc[f] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const cards = [
    {
      title: "Total Students",
      value: students.length,
      icon: Users,
      page: "students" as AdminPage,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Forms / Classes",
      value: Object.keys(formCounts).length,
      icon: BookOpen,
      page: "grades" as AdminPage,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Fee Records",
      value: "—",
      icon: CreditCard,
      page: "fees" as AdminPage,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Active Portal",
      value: "Online",
      icon: TrendingUp,
      page: "users" as AdminPage,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Magomano Secondary School — Management Overview
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card
              className="shadow-card hover:shadow-card-hover cursor-pointer"
              onClick={() => onNavigate(card.page)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                      {card.title}
                    </p>
                    {isLoading && typeof card.value === "number" ? (
                      <Skeleton className="h-7 w-12" />
                    ) : (
                      <p className={`text-2xl font-bold ${card.color}`}>
                        {card.value.toString()}
                      </p>
                    )}
                  </div>
                  <div
                    className={`w-10 h-10 rounded-full ${card.bg} flex items-center justify-center`}
                  >
                    <card.icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="shadow-card">
        <CardContent className="p-5">
          <h2 className="text-base font-semibold mb-4">Students by Form</h2>
          {isLoading ? (
            <Skeleton className="h-32" />
          ) : Object.keys(formCounts).length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No students enrolled yet.
            </p>
          ) : (
            <div className="space-y-3">
              {Object.entries(formCounts)
                .sort()
                .map(([form, count]) => (
                  <div key={form}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">Form {form}</span>
                      <span className="text-muted-foreground">
                        {count} student{count !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{
                          width: `${Math.min(100, (count / students.length) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
