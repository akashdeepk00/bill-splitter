import { useState, useEffect } from "react";
import { useAppMutations } from "@/hooks/use-app-mutations";
import { type Member, type Expense } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface EditExpenseDialogProps {
  projectId: number;
  members: Member[];
  expense: Expense | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditExpenseDialog({ projectId, members, expense, open, onOpenChange }: EditExpenseDialogProps) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidById, setPaidById] = useState<string>("");
  const [splitAmong, setSplitAmong] = useState<number[]>([]);
  const { updateExpense } = useAppMutations();

  useEffect(() => {
    if (expense && open) {
      setDescription(expense.description);
      setAmount(String(expense.amount));
      setPaidById(String(expense.paidById));
      setSplitAmong(expense.splitAmong);
    }
  }, [expense, open]);

  const toggleMemberSplit = (memberId: number) => {
    setSplitAmong(prev =>
      prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expense || !description || !amount || !paidById || splitAmong.length === 0) return;
    updateExpense.mutate({
      projectId,
      expenseId: expense.id,
      data: {
        description,
        amount: parseFloat(amount),
        paidById: parseInt(paidById),
        splitAmong,
      }
    }, {
      onSuccess: () => onOpenChange(false)
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Edit Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          <div className="space-y-2">
            <Label className="text-muted-foreground font-medium">What was it for?</Label>
            <Input
              placeholder="e.g., Dinner at Cafe"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-xl border-border/50 bg-muted/50"
              required
            />
          </div>
          <div className="space-y-2">
            <Label className="text-muted-foreground font-medium">Amount (₹)</Label>
            <Input
              type="number"
              min="1"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="rounded-xl border-border/50 bg-muted/50 font-medium"
              required
            />
          </div>
          <div className="space-y-2">
            <Label className="text-muted-foreground font-medium">Who paid?</Label>
            <Select value={paidById} onValueChange={setPaidById} required>
              <SelectTrigger className="rounded-xl bg-muted/50 border-border/50">
                <SelectValue placeholder="Select member" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {members.map(m => (
                  <SelectItem key={m.id} value={m.id.toString()}>{m.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3 pt-2">
            <Label className="text-muted-foreground font-medium">Split among</Label>
            <div className="bg-muted/30 p-4 rounded-xl border border-border/40 space-y-3">
              {members.map(m => (
                <div key={m.id} className="flex items-center space-x-3">
                  <Checkbox
                    id={`edit-split-${m.id}`}
                    checked={splitAmong.includes(m.id)}
                    onCheckedChange={() => toggleMemberSplit(m.id)}
                    className="rounded text-primary data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <label htmlFor={`edit-split-${m.id}`} className="text-sm font-medium leading-none cursor-pointer">
                    {m.name}
                  </label>
                </div>
              ))}
              {splitAmong.length === 0 && (
                <p className="text-xs text-destructive">Must select at least one person.</p>
              )}
            </div>
          </div>
          <Button
            type="submit"
            className="w-full rounded-xl mt-2"
            disabled={!description || !amount || !paidById || splitAmong.length === 0 || updateExpense.isPending}
          >
            {updateExpense.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
