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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Student } from "../../backend.d";
import {
  useAddStudent,
  useAllStudents,
  useDeleteStudent,
  useLinkParent,
  useUpdateStudent,
} from "../../hooks/useQueries";

type Mode = "add" | "edit" | "link" | null;

export default function StudentsPage() {
  const { data: students = [], isLoading } = useAllStudents();
  const addStudent = useAddStudent();
  const updateStudent = useUpdateStudent();
  const deleteStudent = useDeleteStudent();
  const linkParent = useLinkParent();

  const [mode, setMode] = useState<Mode>(null);
  const [selected, setSelected] = useState<Student | null>(null);
  const [form, setForm] = useState({ name: "", form: "", year: "" });
  const [parentPrincipal, setParentPrincipal] = useState("");

  const openAdd = () => {
    setForm({ name: "", form: "", year: "" });
    setMode("add");
  };
  const openEdit = (s: Student) => {
    setSelected(s);
    setForm({
      name: s.name,
      form: s.form.toString(),
      year: s.yearOfEnrollment.toString(),
    });
    setMode("edit");
  };
  const openLink = (s: Student) => {
    setSelected(s);
    setParentPrincipal("");
    setMode("link");
  };
  const closeModal = () => {
    setMode(null);
    setSelected(null);
  };

  const handleSubmit = async () => {
    try {
      if (mode === "add") {
        await addStudent.mutateAsync({
          name: form.name,
          form: BigInt(form.form),
          year: BigInt(form.year),
        });
        toast.success("Student added successfully");
      } else if (mode === "edit" && selected) {
        await updateStudent.mutateAsync({
          ...selected,
          name: form.name,
          form: BigInt(form.form),
          yearOfEnrollment: BigInt(form.year),
        });
        toast.success("Student updated");
      }
      closeModal();
    } catch {
      toast.error("Operation failed. Please try again.");
    }
  };

  const handleDelete = async (id: bigint) => {
    if (!confirm("Delete this student? This cannot be undone.")) return;
    try {
      await deleteStudent.mutateAsync(id);
      toast.success("Student deleted");
    } catch {
      toast.error("Failed to delete student.");
    }
  };

  const handleLink = async () => {
    if (!selected) return;
    try {
      await linkParent.mutateAsync({
        studentId: selected.id,
        principal: parentPrincipal,
      });
      toast.success("Parent linked successfully");
      closeModal();
    } catch {
      toast.error("Invalid principal or operation failed.");
    }
  };

  const isPending = addStudent.isPending || updateStudent.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Students</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage enrolled students.
          </p>
        </div>
        <Button
          data-ocid="students.open_modal_button"
          onClick={openAdd}
          className="gap-2"
        >
          <Plus className="h-4 w-4" /> Add Student
        </Button>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : students.length === 0 ? (
            <p
              data-ocid="students.empty_state"
              className="text-muted-foreground text-sm text-center py-12"
            >
              No students found. Add your first student.
            </p>
          ) : (
            <Table data-ocid="students.table">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Form</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Parent</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((s, i) => (
                  <TableRow
                    key={s.id.toString()}
                    data-ocid={`students.item.${i + 1}`}
                  >
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>Form {s.form.toString()}</TableCell>
                    <TableCell>{s.yearOfEnrollment.toString()}</TableCell>
                    <TableCell>
                      {s.parentPrincipal ? (
                        <span className="text-xs text-green-600 font-medium">
                          Linked
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          None
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          data-ocid={`students.edit_button.${i + 1}`}
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(s)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          data-ocid={`students.link_button.${i + 1}`}
                          variant="ghost"
                          size="sm"
                          onClick={() => openLink(s)}
                          title="Link Parent"
                        >
                          <Link className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          data-ocid={`students.delete_button.${i + 1}`}
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(s.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={mode === "add" || mode === "edit"}
        onOpenChange={(o) => !o && closeModal()}
      >
        <DialogContent data-ocid="students.dialog">
          <DialogHeader>
            <DialogTitle>
              {mode === "add" ? "Add New Student" : "Edit Student"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                data-ocid="students.input"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Student name"
              />
            </div>
            <div className="space-y-2">
              <Label>Form (1–4)</Label>
              <Input
                value={form.form}
                onChange={(e) =>
                  setForm((p) => ({ ...p, form: e.target.value }))
                }
                placeholder="e.g. 3"
                type="number"
                min="1"
                max="4"
              />
            </div>
            <div className="space-y-2">
              <Label>Year of Enrollment</Label>
              <Input
                value={form.year}
                onChange={(e) =>
                  setForm((p) => ({ ...p, year: e.target.value }))
                }
                placeholder="e.g. 2023"
                type="number"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeModal}
              data-ocid="students.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending || !form.name || !form.form || !form.year}
              data-ocid="students.submit_button"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {mode === "add" ? "Add Student" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={mode === "link"} onOpenChange={(o) => !o && closeModal()}>
        <DialogContent data-ocid="students.link.dialog">
          <DialogHeader>
            <DialogTitle>Link Parent to {selected?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Parent Principal ID</Label>
            <Input
              data-ocid="students.link.input"
              value={parentPrincipal}
              onChange={(e) => setParentPrincipal(e.target.value)}
              placeholder="e.g. aaaaa-bbbbb-ccccc-..."
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeModal}
              data-ocid="students.link.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleLink}
              disabled={linkParent.isPending || !parentPrincipal}
              data-ocid="students.link.confirm_button"
            >
              {linkParent.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Link Parent
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
