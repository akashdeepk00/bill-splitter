import { useState } from "react";
import { useAppMutations } from "@/hooks/use-app-mutations";
import { useListAllMembers, type Member } from "@workspace/api-client-react";
import { MemberAvatar } from "@/components/member-avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Plus } from "lucide-react";

interface AddMemberDialogProps {
  projectId: number;
  currentCount: number;
  existingMembers: Member[];
}

export function AddMemberDialog({ projectId, currentCount, existingMembers }: AddMemberDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const { addMember } = useAppMutations();
  const { data: allMembers } = useListAllMembers();

  const isFull = currentCount >= 5;
  const existingIds = new Set(existingMembers.map(m => m.id));
  const suggestions = (allMembers ?? []).filter(m => !existingIds.has(m.id)).slice(0, 8);

  const handleAdd = (memberName: string) => {
    if (!memberName.trim() || isFull) return;
    addMember.mutate({ projectId, data: { name: memberName } }, {
      onSuccess: () => {
        setOpen(false);
        setName("");
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAdd(name);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" className="rounded-xl" disabled={isFull}>
          <UserPlus className="w-4 h-4 mr-2" />
          {isFull ? "Project Full (Max 5)" : "Add Member"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[420px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Add Member</DialogTitle>
        </DialogHeader>
        <div className="mt-4 space-y-5">
          {suggestions.length > 0 && (
            <div>
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 block">Previously added</Label>
              <div className="flex flex-wrap gap-2">
                {suggestions.map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleAdd(m.name)}
                    disabled={addMember.isPending}
                    className="flex items-center gap-2 bg-muted/60 hover:bg-primary/10 border border-border/50 hover:border-primary/30 rounded-full px-3 py-1.5 text-sm font-medium transition-all"
                  >
                    <MemberAvatar name={m.name} size={22} />
                    <span>{m.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="memberName" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">New name</Label>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                id="memberName"
                placeholder="e.g., Rahul"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border-border/50 focus:border-primary bg-muted/50 flex-1"
              />
              <Button type="submit" className="rounded-xl px-4" disabled={!name.trim() || addMember.isPending}>
                <Plus className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
