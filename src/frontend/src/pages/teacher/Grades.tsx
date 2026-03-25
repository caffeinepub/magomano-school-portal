import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddGrade,
  useAllStudents,
  useDeleteGrade,
  useStudentGrades,
} from "../../hooks/useQueries";

export default function TeacherGrades() {
  const { data: students = [], isLoading: studentsLoading } = useAllStudents();
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [gradeForm, setGradeForm] = useState({
    subject: "",
    examType: "End Term",
    term: "1",
    year: new Date().getFullYear().toString(),
    score: "",
    grade: "A",
  });

  const studentId = selectedStudentId
    ? BigInt(selectedStudentId)
    : (students[0]?.id ?? null);
  const effectiveStudentId =
    selectedStudentId || students[0]?.id?.toString() || "";
  const { data: grades = [], isLoading: gradesLoading } =
    useStudentGrades(studentId);
  const addGrade = useAddGrade();
  const deleteGrade = useDeleteGrade();

  const handleAdd = async () => {
    if (!studentId) return;
    try {
      await addGrade.mutateAsync({
        studentId,
        subject: gradeForm.subject,
        examType: gradeForm.examType,
        term: BigInt(gradeForm.term),
        year: BigInt(gradeForm.year),
        score: BigInt(gradeForm.score),
        grade: gradeForm.grade,
      });
      toast.success("Grade added");
      setOpen(false);
      setGradeForm((p) => ({ ...p, subject: "", score: "" }));
    } catch {
      toast.error("Failed to add grade.");
    }
  };

  const handleDelete = async (id: bigint) => {
    if (!confirm("Delete this grade record?")) return;
    try {
      await deleteGrade.mutateAsync(id);
      toast.success("Grade deleted");
    } catch {
      toast.error("Failed to delete.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Enter Grades</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Select a student and record their grade results.
          </p>
        </div>
        <Button
          data-ocid="grades.open_modal_button"
          onClick={() => setOpen(true)}
          className="gap-2"
          disabled={!studentId}
        >
          <Plus className="h-4 w-4" /> Add Grade
        </Button>
      </div>

      {studentsLoading ? (
        <Skeleton className="h-10 w-60" />
      ) : (
        <div className="flex items-center gap-3">
          <Label htmlFor="grade-student-select" className="text-sm font-medium">
            Select Student:
          </Label>
          <Select
            value={effectiveStudentId}
            onValueChange={(v) => setSelectedStudentId(v)}
          >
            <SelectTrigger
              id="grade-student-select"
              className="w-56"
              data-ocid="grades.student.select"
            >
              <SelectValue placeholder="Select student" />
            </SelectTrigger>
            <SelectContent>
              {students.map((s) => (
                <SelectItem key={s.id.toString()} value={s.id.toString()}>
                  {s.name} — Form {s.form.toString()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Card className="shadow-card">
        <CardContent className="p-0">
          {gradesLoading ? (
            <div className="p-6 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
          ) : grades.length === 0 ? (
            <p
              data-ocid="grades.empty_state"
              className="text-muted-foreground text-sm text-center py-12"
            >
              No grades recorded for this student.
            </p>
          ) : (
            <Table data-ocid="grades.table">
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>Exam Type</TableHead>
                  <TableHead>Term</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {grades.map((g, i) => (
                  <TableRow
                    key={`${g.subject}-${g.term}-${g.year}-${i}`}
                    data-ocid={`grades.item.${i + 1}`}
                  >
                    <TableCell className="font-medium">{g.subject}</TableCell>
                    <TableCell>{g.examType}</TableCell>
                    <TableCell>Term {g.term.toString()}</TableCell>
                    <TableCell>{g.year.toString()}</TableCell>
                    <TableCell>{g.score.toString()}%</TableCell>
                    <TableCell>
                      <span className="font-bold">{g.grade}</span>
                    </TableCell>
                    <TableCell>
                      <Button
                        data-ocid={`grades.delete_button.${i + 1}`}
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => handleDelete(BigInt(i))}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="grades.dialog">
          <DialogHeader>
            <DialogTitle>Add Grade Record</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Subject</Label>
              <Input
                data-ocid="grades.input"
                value={gradeForm.subject}
                onChange={(e) =>
                  setGradeForm((p) => ({ ...p, subject: e.target.value }))
                }
                placeholder="e.g. Mathematics"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Exam Type</Label>
                <Input
                  value={gradeForm.examType}
                  onChange={(e) =>
                    setGradeForm((p) => ({ ...p, examType: e.target.value }))
                  }
                  placeholder="e.g. End Term"
                />
              </div>
              <div className="space-y-1">
                <Label>Term</Label>
                <Input
                  value={gradeForm.term}
                  onChange={(e) =>
                    setGradeForm((p) => ({ ...p, term: e.target.value }))
                  }
                  type="number"
                  min="1"
                  max="3"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Year</Label>
                <Input
                  value={gradeForm.year}
                  onChange={(e) =>
                    setGradeForm((p) => ({ ...p, year: e.target.value }))
                  }
                  type="number"
                />
              </div>
              <div className="space-y-1">
                <Label>Score (%)</Label>
                <Input
                  value={gradeForm.score}
                  onChange={(e) =>
                    setGradeForm((p) => ({ ...p, score: e.target.value }))
                  }
                  type="number"
                  min="0"
                  max="100"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Grade</Label>
              <Select
                value={gradeForm.grade}
                onValueChange={(v) => setGradeForm((p) => ({ ...p, grade: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["A", "B", "C", "D", "E"].map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="grades.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAdd}
              disabled={
                addGrade.isPending || !gradeForm.subject || !gradeForm.score
              }
              data-ocid="grades.submit_button"
            >
              {addGrade.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Add Grade
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
