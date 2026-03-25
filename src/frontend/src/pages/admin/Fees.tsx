import { Badge } from "@/components/ui/badge";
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
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CreditCard, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddFeeRecord,
  useAllStudents,
  useRecordPayment,
  useStudentFees,
} from "../../hooks/useQueries";

export default function AdminFees() {
  const { data: students = [], isLoading: studentsLoading } = useAllStudents();
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [feeDialogOpen, setFeeDialogOpen] = useState(false);
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [selectedFeeIdx, setSelectedFeeIdx] = useState<number>(0);
  const [payAmount, setPayAmount] = useState("");
  const [feeForm, setFeeForm] = useState({
    academicYear: `${new Date().getFullYear()}`,
    totalFees: "",
    currency: "KES",
  });

  const studentId = selectedStudentId
    ? BigInt(selectedStudentId)
    : (students[0]?.id ?? null);
  const effectiveStudentId =
    selectedStudentId || students[0]?.id?.toString() || "";
  const { data: fees = [], isLoading: feesLoading } = useStudentFees(studentId);
  const addFee = useAddFeeRecord();
  const recordPayment = useRecordPayment();

  const handleAddFee = async () => {
    if (!studentId) return;
    try {
      await addFee.mutateAsync({
        studentId,
        totalFees: BigInt(feeForm.totalFees),
        amountPaid: 0n,
        academicYear: feeForm.academicYear,
        currency: feeForm.currency,
      });
      toast.success("Fee record added");
      setFeeDialogOpen(false);
    } catch {
      toast.error("Failed to add fee record.");
    }
  };

  const handlePayment = async () => {
    try {
      await recordPayment.mutateAsync({
        feeId: BigInt(selectedFeeIdx),
        amount: BigInt(payAmount),
      });
      toast.success("Payment recorded");
      setPayDialogOpen(false);
      setPayAmount("");
    } catch {
      toast.error("Failed to record payment.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Fees</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage student fee records and payments.
          </p>
        </div>
        <Button
          data-ocid="fees.open_modal_button"
          onClick={() => setFeeDialogOpen(true)}
          className="gap-2"
          disabled={!studentId}
        >
          <Plus className="h-4 w-4" /> Add Fee Record
        </Button>
      </div>

      {studentsLoading ? (
        <Skeleton className="h-10 w-60" />
      ) : (
        <div className="flex items-center gap-3">
          <Label htmlFor="fee-student-select" className="text-sm font-medium">
            Select Student:
          </Label>
          <Select
            value={effectiveStudentId}
            onValueChange={(v) => setSelectedStudentId(v)}
          >
            <SelectTrigger
              id="fee-student-select"
              className="w-56"
              data-ocid="fees.student.select"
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

      {feesLoading ? (
        <Skeleton className="h-40" />
      ) : fees.length === 0 ? (
        <Card>
          <CardContent
            className="py-12 text-center"
            data-ocid="fees.empty_state"
          >
            <p className="text-muted-foreground">
              No fee records for this student.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {fees.map((fee, i) => {
            const balance = Number(fee.totalFees - fee.amountPaid);
            const pct =
              fee.totalFees > 0n
                ? Math.round(
                    (Number(fee.amountPaid) / Number(fee.totalFees)) * 100,
                  )
                : 0;
            return (
              <Card
                key={`${fee.academicYear}-${i}`}
                data-ocid={`fees.item.${i + 1}`}
                className="shadow-card"
              >
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{fee.academicYear}</p>
                    <Badge
                      variant={balance <= 0 ? "default" : "destructive"}
                      className={
                        balance <= 0 ? "bg-green-100 text-green-700" : ""
                      }
                    >
                      {balance <= 0 ? "Cleared" : "Outstanding"}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Total</p>
                      <p className="font-bold">
                        {fee.currency} {Number(fee.totalFees).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Paid</p>
                      <p className="font-bold text-green-600">
                        {fee.currency} {Number(fee.amountPaid).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Balance</p>
                      <p
                        className={`font-bold ${balance > 0 ? "text-red-600" : "text-green-600"}`}
                      >
                        {fee.currency} {Math.abs(balance).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Progress value={pct} className="h-2" />
                  <Button
                    data-ocid={`fees.payment.button.${i + 1}`}
                    size="sm"
                    variant="outline"
                    className="w-full gap-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                    onClick={() => {
                      setSelectedFeeIdx(i);
                      setPayDialogOpen(true);
                    }}
                  >
                    <CreditCard className="h-4 w-4" /> Record Payment
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={feeDialogOpen} onOpenChange={setFeeDialogOpen}>
        <DialogContent data-ocid="fees.dialog">
          <DialogHeader>
            <DialogTitle>Add Fee Record</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Academic Year</Label>
              <Input
                data-ocid="fees.input"
                value={feeForm.academicYear}
                onChange={(e) =>
                  setFeeForm((p) => ({ ...p, academicYear: e.target.value }))
                }
                placeholder="e.g. 2025"
              />
            </div>
            <div className="space-y-1">
              <Label>Total Fees (KES)</Label>
              <Input
                value={feeForm.totalFees}
                onChange={(e) =>
                  setFeeForm((p) => ({ ...p, totalFees: e.target.value }))
                }
                type="number"
                placeholder="e.g. 45000"
              />
            </div>
            <div className="space-y-1">
              <Label>Currency</Label>
              <Input
                value={feeForm.currency}
                onChange={(e) =>
                  setFeeForm((p) => ({ ...p, currency: e.target.value }))
                }
                placeholder="KES"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setFeeDialogOpen(false)}
              data-ocid="fees.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddFee}
              disabled={addFee.isPending || !feeForm.totalFees}
              data-ocid="fees.submit_button"
            >
              {addFee.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Add Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={payDialogOpen} onOpenChange={setPayDialogOpen}>
        <DialogContent data-ocid="fees.payment.dialog">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Amount (KES)</Label>
            <Input
              data-ocid="fees.payment.input"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              type="number"
              placeholder="e.g. 10000"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPayDialogOpen(false)}
              data-ocid="fees.payment.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePayment}
              disabled={recordPayment.isPending || !payAmount}
              data-ocid="fees.payment.confirm_button"
            >
              {recordPayment.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Record Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
