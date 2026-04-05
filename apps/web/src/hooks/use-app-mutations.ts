import { useQueryClient } from "@tanstack/react-query";
import { 
  useCreateProject, 
  useDeleteProject, 
  useAddMember, 
  useRemoveMember, 
  useCreateExpense, 
  useDeleteExpense,
  useUpdateExpense,
  useCloseProject,
  useDuplicateProject,
  getListProjectsQueryKey,
  getGetProjectQueryKey,
  getGetSettlementsQueryKey,
  getListMembersQueryKey,
  getListExpensesQueryKey,
  getListAllMembersQueryKey
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

// Helper hook to centralize cache invalidation for our mutations
export function useAppMutations() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const invalidateProjects = () => {
    queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
  };

  const invalidateProjectDetails = (projectId: number) => {
    queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
    queryClient.invalidateQueries({ queryKey: getGetSettlementsQueryKey(projectId) });
    queryClient.invalidateQueries({ queryKey: getListMembersQueryKey(projectId) });
    queryClient.invalidateQueries({ queryKey: getListExpensesQueryKey(projectId) });
    invalidateProjects(); // Update total expenses on home page
  };

  const createProject = useCreateProject({
    mutation: {
      onSuccess: () => {
        invalidateProjects();
        toast({ title: "Project created", description: "Your new project is ready." });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.message })
    }
  });

  const deleteProject = useDeleteProject({
    mutation: {
      onSuccess: () => {
        invalidateProjects();
        toast({ title: "Project deleted" });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.message })
    }
  });

  const addMember = useAddMember({
    mutation: {
      onSuccess: (data, variables) => {
        invalidateProjectDetails(variables.projectId);
        toast({ title: "Member added", description: `${data.name} joined the project.` });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.message })
    }
  });

  const removeMember = useRemoveMember({
    mutation: {
      onSuccess: (_, variables) => {
        invalidateProjectDetails(variables.projectId);
        toast({ title: "Member removed" });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.message })
    }
  });

  const createExpense = useCreateExpense({
    mutation: {
      onSuccess: (_, variables) => {
        invalidateProjectDetails(variables.projectId);
        toast({ title: "Expense added", description: "Balances have been updated." });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.message })
    }
  });

  const deleteExpense = useDeleteExpense({
    mutation: {
      onSuccess: (_, variables) => {
        invalidateProjectDetails(variables.projectId);
        toast({ title: "Expense deleted", description: "Balances have been recalculated." });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.message })
    }
  });

  const updateExpense = useUpdateExpense({
    mutation: {
      onSuccess: (_, variables) => {
        invalidateProjectDetails(variables.projectId);
        toast({ title: "Expense updated", description: "Balances have been recalculated." });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.message })
    }
  });

  const closeProject = useCloseProject({
    mutation: {
      onSuccess: (_, variables) => {
        invalidateProjects();
        queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(variables.projectId) });
        toast({ title: "Project submitted", description: "The project has been closed. Download your report below." });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.message })
    }
  });

  const duplicateProject = useDuplicateProject({
    mutation: {
      onSuccess: (data) => {
        invalidateProjects();
        queryClient.invalidateQueries({ queryKey: getListAllMembersQueryKey() });
        toast({ title: "Project duplicated!", description: `"${data.name}" is ready.` });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.message })
    }
  });

  return {
    createProject,
    deleteProject,
    addMember,
    removeMember,
    createExpense,
    deleteExpense,
    updateExpense,
    closeProject,
    duplicateProject
  };
}
