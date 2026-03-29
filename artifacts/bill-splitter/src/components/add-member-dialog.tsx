import { useState } from "react";
import { useAppMutations } from "@/hooks/use-app-mutations";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus } from "lucide-react";

export function AddMemberDialog({ projectId, currentCount }: { projectId: number, currentCount: number }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const { addMember } = useAppMutations();

  const isFull = currentCount >= 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isFull) return;
    
    addMember.mutate({ 
      projectId,
      data: { name } 
    }, {
      onSuccess: () => {
        setOpen(false);
        setName("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" className="rounded-xl" disabled={isFull}>
          <UserPlus className="w-4 h-4 mr-2" />
          {isFull ? "Project Full (Max 5)" : "Add Member"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Add Project Member</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="memberName" className="text-muted-foreground font-medium">Member Name</Label>
            <Input
              id="memberName"
              placeholder="e.g., Rahul"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border-border/50 focus:border-primary focus:ring-primary/20 bg-muted/50"
              required
            />
          </div>
          <Button 
            type="submit" 
            className="w-full rounded-xl" 
            disabled={!name.trim() || addMember.isPending}
          >
            {addMember.isPending ? "Adding..." : "Add Member"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
