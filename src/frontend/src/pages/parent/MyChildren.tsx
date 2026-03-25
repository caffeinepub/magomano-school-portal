import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users } from "lucide-react";
import { useMyChildren } from "../../hooks/useQueries";

export default function MyChildren() {
  const { data: children = [], isLoading } = useMyChildren();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Children</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Enrolled students linked to your account.
        </p>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : children.length === 0 ? (
        <Card>
          <CardContent
            className="py-16 text-center"
            data-ocid="children.empty_state"
          >
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              No children linked to your account.
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Please contact the school administrator.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {children.map((child, idx) => (
            <Card
              key={child.id.toString()}
              data-ocid={`children.item.${idx + 1}`}
              className="shadow-card hover:shadow-card-hover transition-shadow"
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                    {child.name[0].toUpperCase()}
                  </div>
                  <div>
                    <CardTitle className="text-base">{child.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Student ID: {child.id.toString()}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Form / Class</span>
                    <span className="font-medium">
                      Form {child.form.toString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Year of Enrollment
                    </span>
                    <span className="font-medium">
                      {child.yearOfEnrollment.toString()}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
