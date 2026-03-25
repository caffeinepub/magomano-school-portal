import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useClaimAdmin } from "../hooks/useQueries";

export default function ClaimAdminDialog() {
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState("");
  const { mutate, isPending } = useClaimAdmin();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    mutate(token, {
      onSuccess: (result) => {
        if (result) {
          toast.success("Admin access granted. Reloading...");
          setOpen(false);
          setTimeout(() => window.location.reload(), 1000);
        } else {
          toast.error("Invalid token. Please try again.");
        }
      },
      onError: () => {
        toast.error("Something went wrong.");
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          data-ocid="claim_admin.open_modal_button"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <Shield className="h-3 w-3" />
          Claim Admin Access
        </button>
      </DialogTrigger>
      <DialogContent data-ocid="claim_admin.dialog" className="sm:max-w-sm">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Admin Access</DialogTitle>
            <DialogDescription>
              Enter the admin secret token to gain administrator access.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="admin-token" className="mb-2 block">
              Secret Token
            </Label>
            <Input
              id="admin-token"
              data-ocid="claim_admin.input"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter secret token"
              required
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              data-ocid="claim_admin.cancel_button"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="claim_admin.submit_button"
              disabled={isPending || !token}
            >
              {isPending ? "Verifying..." : "Claim Admin"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
