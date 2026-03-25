import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useState } from "react";
import { useMyChildFees, useMyChildren } from "../../hooks/useQueries";

export default function FeeStatus() {
  const { data: children = [], isLoading: childrenLoading } = useMyChildren();
  const [selectedId, setSelectedId] = useState<string>("");

  const childId = selectedId ? BigInt(selectedId) : (children[0]?.id ?? null);
  const effectiveId = selectedId || children[0]?.id?.toString() || "";
  const { data: fees = [], isLoading: feesLoading } = useMyChildFees(childId);

  const selectedChild = children.find((c) => c.id.toString() === effectiveId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Fee Status</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Fee balance and payment history for your children.
        </p>
      </div>

      {childrenLoading ? (
        <Skeleton className="h-10 w-60" />
      ) : children.length === 0 ? (
        <p className="text-muted-foreground">No children found.</p>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <Label htmlFor="fee-child-select" className="text-sm font-medium">
              Select Child:
            </Label>
            <Select value={effectiveId} onValueChange={(v) => setSelectedId(v)}>
              <SelectTrigger
                id="fee-child-select"
                className="w-48"
                data-ocid="fees.select"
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

          {feesLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : fees.length === 0 ? (
            <Card>
              <CardContent
                className="py-12 text-center"
                data-ocid="fees.empty_state"
              >
                <p className="text-muted-foreground">
                  No fee records found for {selectedChild?.name}.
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
                const isPaid = balance <= 0;
                return (
                  <Card
                    key={`${fee.academicYear}-${i}`}
                    data-ocid={`fees.item.${i + 1}`}
                    className="shadow-card"
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">
                          Academic Year {fee.academicYear}
                        </CardTitle>
                        <Badge
                          variant={isPaid ? "default" : "destructive"}
                          className={
                            isPaid ? "bg-green-100 text-green-700" : ""
                          }
                        >
                          {isPaid ? "Paid" : "Outstanding"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-secondary rounded-md p-3">
                          <p className="text-muted-foreground text-xs mb-1">
                            Total Fees
                          </p>
                          <p className="font-bold text-foreground">
                            {fee.currency}{" "}
                            {Number(fee.totalFees).toLocaleString()}
                          </p>
                        </div>
                        <div className="bg-secondary rounded-md p-3">
                          <p className="text-muted-foreground text-xs mb-1">
                            Amount Paid
                          </p>
                          <p className="font-bold text-green-600">
                            {fee.currency}{" "}
                            {Number(fee.amountPaid).toLocaleString()}
                          </p>
                        </div>
                        <div className="bg-secondary rounded-md p-3">
                          <p className="text-muted-foreground text-xs mb-1">
                            Balance
                          </p>
                          <p
                            className={`font-bold ${balance > 0 ? "text-red-600" : "text-green-600"}`}
                          >
                            {fee.currency} {Math.abs(balance).toLocaleString()}
                          </p>
                        </div>
                        <div className="bg-secondary rounded-md p-3">
                          <p className="text-muted-foreground text-xs mb-1">
                            Currency
                          </p>
                          <p className="font-bold">{fee.currency}</p>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>Payment Progress</span>
                          <span>{pct}%</span>
                        </div>
                        <Progress value={pct} className="h-2" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
