import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { GraduationCap, Loader2, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  UserRole,
  useAddTeacher,
  useAssignRole,
  useGetAllTeachers,
  useRemoveTeacher,
} from "../../hooks/useQueries";

export default function UserManagement() {
  const [principal, setPrincipal] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.user);
  const assignRole = useAssignRole();

  const [teacherPrincipal, setTeacherPrincipal] = useState("");
  const { data: teachers = [], isLoading: teachersLoading } =
    useGetAllTeachers();
  const addTeacher = useAddTeacher();
  const removeTeacher = useRemoveTeacher();

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!principal.trim()) return;
    try {
      await assignRole.mutateAsync({ principal: principal.trim(), role });
      toast.success(`Role "${role}" assigned to user.`);
      setPrincipal("");
    } catch {
      toast.error("Failed to assign role. Check the principal ID.");
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherPrincipal.trim()) return;
    try {
      await addTeacher.mutateAsync(teacherPrincipal.trim());
      toast.success("Teacher added successfully.");
      setTeacherPrincipal("");
    } catch {
      toast.error("Failed to add teacher. Check the principal ID.");
    }
  };

  const handleRemoveTeacher = async (principalStr: string) => {
    if (!confirm("Remove this teacher?")) return;
    try {
      await removeTeacher.mutateAsync(principalStr);
      toast.success("Teacher removed.");
    } catch {
      toast.error("Failed to remove teacher.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Assign roles to portal users.
        </p>
      </div>

      <div className="max-w-lg space-y-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Assign User Role
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleAssign}
              className="space-y-4"
              data-ocid="users.panel"
            >
              <div className="space-y-2">
                <Label htmlFor="principal">User Principal ID</Label>
                <Input
                  id="principal"
                  data-ocid="users.input"
                  value={principal}
                  onChange={(e) => setPrincipal(e.target.value)}
                  placeholder="aaaaa-bbbbb-ccccc-ddddd-eee"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select
                  value={role}
                  onValueChange={(v) => setRole(v as UserRole)}
                >
                  <SelectTrigger data-ocid="users.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={UserRole.admin}>Admin</SelectItem>
                    <SelectItem value={UserRole.user}>Parent (User)</SelectItem>
                    <SelectItem value={UserRole.guest}>Guest</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="submit"
                data-ocid="users.submit_button"
                className="w-full"
                disabled={assignRole.isPending || !principal.trim()}
              >
                {assignRole.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {assignRole.isPending ? "Assigning..." : "Assign Role"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary" />
              Teacher Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddTeacher} className="flex gap-2">
              <Input
                data-ocid="users.teacher.input"
                value={teacherPrincipal}
                onChange={(e) => setTeacherPrincipal(e.target.value)}
                placeholder="Teacher Principal ID"
                className="flex-1"
                required
              />
              <Button
                type="submit"
                data-ocid="users.teacher.submit_button"
                disabled={addTeacher.isPending || !teacherPrincipal.trim()}
              >
                {addTeacher.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Add Teacher"
                )}
              </Button>
            </form>

            {teachersLoading ? (
              <div
                className="space-y-2"
                data-ocid="users.teacher.loading_state"
              >
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-9" />
                ))}
              </div>
            ) : teachers.length === 0 ? (
              <p
                data-ocid="users.teacher.empty_state"
                className="text-muted-foreground text-sm text-center py-4"
              >
                No teachers added yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {teachers.map((t, i) => {
                  const pStr = t.toString();
                  return (
                    <li
                      key={pStr}
                      data-ocid={`users.teacher.item.${i + 1}`}
                      className="flex items-center justify-between px-3 py-2 bg-secondary rounded-md"
                    >
                      <span className="text-sm font-mono text-muted-foreground">
                        {pStr.slice(0, 10)}...
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-ocid={`users.teacher.delete_button.${i + 1}`}
                        className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                        onClick={() => handleRemoveTeacher(pStr)}
                        disabled={removeTeacher.isPending}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-card max-w-lg">
        <CardContent className="p-5">
          <h3 className="font-semibold mb-3">Role Reference</h3>
          <div className="space-y-3 text-sm">
            <div className="flex gap-3 p-3 bg-secondary rounded-md">
              <span className="font-medium w-16 shrink-0 text-primary">
                Admin
              </span>
              <span className="text-muted-foreground">
                Full access to manage students, grades, fees, and users.
              </span>
            </div>
            <div className="flex gap-3 p-3 bg-secondary rounded-md">
              <span className="font-medium w-20 shrink-0 text-primary">
                Teacher
              </span>
              <span className="text-muted-foreground">
                Enter and manage grades for all students.
              </span>
            </div>
            <div className="flex gap-3 p-3 bg-secondary rounded-md">
              <span className="font-medium w-16 shrink-0 text-primary">
                Parent
              </span>
              <span className="text-muted-foreground">
                View their linked children's grades and fee status.
              </span>
            </div>
            <div className="flex gap-3 p-3 bg-secondary rounded-md">
              <span className="font-medium w-16 shrink-0 text-muted-foreground">
                Guest
              </span>
              <span className="text-muted-foreground">
                Read-only, limited access to the portal.
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
