import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState } from "react";
import { useMyChildGrades, useMyChildren } from "../../hooks/useQueries";

export default function GradesReports() {
  const { data: children = [], isLoading: childrenLoading } = useMyChildren();
  const [selectedId, setSelectedId] = useState<string>("");

  const childId = selectedId ? BigInt(selectedId) : (children[0]?.id ?? null);
  const { data: grades = [], isLoading: gradesLoading } =
    useMyChildGrades(childId);

  const effectiveId = selectedId || children[0]?.id?.toString() || "";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Grades & Reports</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Academic results for your children.
        </p>
      </div>

      {childrenLoading ? (
        <Skeleton className="h-10 w-60" />
      ) : children.length === 0 ? (
        <p className="text-muted-foreground">No children found.</p>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <Label htmlFor="child-select" className="text-sm font-medium">
              Select Child:
            </Label>
            <Select value={effectiveId} onValueChange={(v) => setSelectedId(v)}>
              <SelectTrigger
                id="child-select"
                className="w-48"
                data-ocid="grades.select"
              >
                <SelectValue placeholder="Select child" />
              </SelectTrigger>
              <SelectContent>
                {children.map((c) => (
                  <SelectItem key={c.id.toString()} value={c.id.toString()}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-base">
                Results for{" "}
                {children.find((c) => c.id.toString() === effectiveId)?.name ??
                  ""}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {gradesLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : grades.length === 0 ? (
                <p
                  data-ocid="grades.empty_state"
                  className="text-muted-foreground text-sm text-center py-8"
                >
                  No grade records found.
                </p>
              ) : (
                <Table data-ocid="grades.table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Exam Type</TableHead>
                      <TableHead>Term</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead className="text-center">Score</TableHead>
                      <TableHead className="text-center">Grade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {grades.map((g, i) => (
                      <TableRow
                        key={`${g.subject}-${g.term}-${g.year}-${i}`}
                        data-ocid={`grades.item.${i + 1}`}
                      >
                        <TableCell className="font-medium">
                          {g.subject}
                        </TableCell>
                        <TableCell>{g.examType}</TableCell>
                        <TableCell>Term {g.term.toString()}</TableCell>
                        <TableCell>{g.year.toString()}</TableCell>
                        <TableCell className="text-center">
                          {g.score.toString()}%
                        </TableCell>
                        <TableCell className="text-center">
                          <span
                            className={`text-xs font-bold px-2 py-1 rounded-full ${
                              g.grade === "A"
                                ? "bg-green-100 text-green-700"
                                : g.grade === "B"
                                  ? "bg-blue-100 text-blue-700"
                                  : g.grade === "C"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : g.grade === "D"
                                      ? "bg-orange-100 text-orange-700"
                                      : "bg-red-100 text-red-700"
                            }`}
                          >
                            {g.grade}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
