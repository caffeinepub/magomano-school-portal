import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveProfile } from "../hooks/useQueries";

export default function ProfileSetup() {
  const [name, setName] = useState("");
  const saveProfile = useSaveProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await saveProfile.mutateAsync({ name: name.trim() });
    } catch {
      toast.error("Failed to save profile. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4">
      <Card className="w-full max-w-md" data-ocid="profile_setup.modal">
        <CardHeader className="text-center">
          <img
            src="/assets/generated/school-crest-transparent.dim_120x120.png"
            alt="School Crest"
            className="w-16 h-16 mx-auto mb-3"
          />
          <CardTitle className="text-xl">
            Welcome to Magomano Parent Portal
          </CardTitle>
          <CardDescription>
            Please enter your name to complete setup.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                data-ocid="profile_setup.input"
                placeholder="e.g. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <Button
              data-ocid="profile_setup.submit_button"
              type="submit"
              className="w-full bg-primary hover:bg-primary/90"
              disabled={saveProfile.isPending || !name.trim()}
            >
              {saveProfile.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {saveProfile.isPending ? "Saving..." : "Continue to Portal"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
