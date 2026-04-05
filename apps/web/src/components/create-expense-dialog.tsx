import { useState } from "react";
import { useAppMutations } from "@/hooks/use-app-mutations";
import { type Member } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

export function CreateExpenseDialog({ projectId, members }: { projectId: number, members: Member[] }) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidById, setPaidById] = useState<string>("");
  // By default, select all members for the split
  const [splitAmong, setSplitAmong] = useState<number[]>([]);
  
  const { createExpense } = useAppMutations();

  // Initialize splitAmong with all members when dialog opens
  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      setSplitAmong(members.map(m => m.id));
      if (members.length === 1) setPaidById(members[0].id.toString());
    } else {
      // Reset form
      setDescription("");
      setAmount("");
      setPaidById("");
    }
  };

  const toggleMemberSplit = (memberId: number) => {
    setSplitAmong(prev => 
      prev.includes(memberId) 
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !paidById || splitAmong.length === 0) return;
    
    createExpense.mutate({ 
      projectId,
      data: { 
        description,
        amount: parseFloat(amount),
        paidById: parseInt(paidById),
        splitAmong
      } 
    }, {
      onSuccess: () => {
        setOpen(false);
      }
    });
  };

  const noMembers = members.length === 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="rounded-xl shadow-md shadow-primary/20" disabled={noMembers}>
          <PlusCircle className="w-4 h-4 mr-2" />
          Add Expense
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Record an Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          
          <div className="space-y-2">
            <Label htmlFor="desc" className="text-muted-foreground font-medium">What was it for?</Label>
            <Input
              id="desc"
              placeholder="e.g., Dinner at Cafe"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-xl border-border/50 bg-muted/50"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount" className="text-muted-foreground font-medium">Amount (₹)</Label>
            <Input
              id="amount"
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
                    id={`split-${m.id}`} 
                    checked={splitAmong.includes(m.id)}
                    onCheckedChange={() => toggleMemberSplit(m.id)}
                    className="rounded text-primary data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <label 
                    htmlFor={`split-${m.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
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
            disabled={!description || !amount || !paidById || splitAmong.length === 0 || createExpense.isPending}
          >
            {createExpense.isPending ? "Saving..." : "Save Expense"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
