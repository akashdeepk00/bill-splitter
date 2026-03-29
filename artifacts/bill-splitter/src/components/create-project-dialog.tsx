import { useState } from "react";
import { useAppMutations } from "@/hooks/use-app-mutations";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";

export function CreateProjectDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const { createProject } = useAppMutations();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    createProject.mutate({ 
      data: { name, description: description || null } 
    }, {
      onSuccess: () => {
        setOpen(false);
        setName("");
        setDescription("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all duration-300">
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Create New Project</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-muted-foreground font-medium">Project Name</Label>
            <Input
              id="name"
              placeholder="e.g., Goa Trip 2024"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border-border/50 focus:border-primary focus:ring-primary/20 bg-muted/50"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-muted-foreground font-medium">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="What's this project about?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-xl border-border/50 focus:border-primary focus:ring-primary/20 bg-muted/50 resize-none"
              rows={3}
            />
          </div>
          <Button 
            type="submit" 
            className="w-full rounded-xl" 
            disabled={!name.trim() || createProject.isPending}
          >
            {createProject.isPending ? "Creating..." : "Create Project"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
