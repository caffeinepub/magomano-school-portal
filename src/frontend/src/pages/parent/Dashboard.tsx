import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, CreditCard, TrendingUp, Users } from "lucide-react";
import { motion } from "motion/react";
import type { ParentPage } from "../../App";
import {
  useMyChildFees,
  useMyChildGrades,
  useMyChildren,
} from "../../hooks/useQueries";
import { useGetCallerUserProfile } from "../../hooks/useQueries";

interface Props {
  onNavigate: (page: ParentPage) => void;
}

export default function ParentDashboard({ onNavigate }: Props) {
  const { data: profile } = useGetCallerUserProfile();
  const { data: children = [], isLoading } = useMyChildren();

  const firstChildId = children[0]?.id ?? null;
  const { data: firstChildFees = [] } = useMyChildFees(firstChildId);
  const { data: firstChildGrades = [] } = useMyChildGrades(firstChildId);

  const totalBalance = firstChildFees.reduce(
    (sum, f) => sum + Number(f.totalFees - f.amountPaid),
    0,
  );
  const avgScore =
    firstChildGrades.length > 0
      ? Math.round(
          firstChildGrades.reduce((s, g) => s + Number(g.score), 0) /
            firstChildGrades.length,
        )
      : null;

  const summaryCards = [
    {
      title: "My Children",
      value: isLoading ? "..." : children.length.toString(),
      sub: "Enrolled students",
      icon: Users,
      page: "my-children" as ParentPage,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Academic Performance",
      value: avgScore !== null ? `${avgScore}%` : "N/A",
      sub: firstChildId ? "Average score" : "No data",
      icon: TrendingUp,
      page: "grades" as ParentPage,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Fee Balance",
      value: `KES ${totalBalance.toLocaleString()}`,
      sub: "Outstanding balance",
      icon: CreditCard,
      page: "fees" as ParentPage,
      color: totalBalance > 0 ? "text-red-600" : "text-green-600",
      bg: totalBalance > 0 ? "bg-red-50" : "bg-green-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div data-ocid="parent_dashboard.section">
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back, {profile?.name?.split(" ")[0] ?? "Parent"} 👋
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Here's an overview of your children's progress.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {summaryCards.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card
              className="shadow-card hover:shadow-card-hover transition-shadow cursor-pointer"
              onClick={() => onNavigate(card.page)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                      {card.title}
                    </p>
                    {isLoading ? (
                      <Skeleton className="h-8 w-24" />
                    ) : (
                      <p className={`text-2xl font-bold ${card.color}`}>
                        {card.value}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {card.sub}
                    </p>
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

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">My Children</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary text-xs"
                onClick={() => onNavigate("my-children")}
              >
                View all <ArrowRight className="ml-1 h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : children.length === 0 ? (
              <p
                data-ocid="parent_dashboard.empty_state"
                className="text-muted-foreground text-sm text-center py-4"
              >
                No children linked to your account. Contact the school admin.
              </p>
            ) : (
              <div className="space-y-2">
                {children.slice(0, 3).map((child, idx) => (
                  <div
                    key={child.id.toString()}
                    data-ocid={`parent_dashboard.item.${idx + 1}`}
                    className="flex items-center justify-between p-3 rounded-md bg-secondary"
                  >
                    <div>
                      <p className="font-medium text-sm">{child.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Form {child.form.toString()} ·{" "}
                        {child.yearOfEnrollment.toString()}
                      </p>
                    </div>
                    <span className="text-xs bg-primary/10 text-primary rounded-full px-2 py-0.5 font-medium">
                      Form {child.form.toString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recent Grades</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary text-xs"
                onClick={() => onNavigate("grades")}
              >
                View all <ArrowRight className="ml-1 h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {firstChildGrades.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                No grade records yet.
              </p>
            ) : (
              <div className="space-y-2">
                {firstChildGrades.slice(0, 4).map((g, i) => (
                  <div
                    key={`${g.subject}-${i}`}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm">{g.subject}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {g.score.toString()}%
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          g.grade === "A"
                            ? "bg-green-100 text-green-700"
                            : g.grade === "B"
                              ? "bg-blue-100 text-blue-700"
                              : g.grade === "C"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                        }`}
                      >
                        {g.grade}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
