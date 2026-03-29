import { useRef, useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useGetProject, useGetSettlements } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { formatRupees, formatDate } from "@/lib/format";
import { AddMemberDialog } from "@/components/add-member-dialog";
import { CreateExpenseDialog } from "@/components/create-expense-dialog";
import { useAppMutations } from "@/hooks/use-app-mutations";
import { generateProjectReport } from "@/lib/generate-report";
import { 
  ArrowLeft, Trash2, Users, Receipt, ArrowRightCircle, 
  AlertCircle, Wallet, UserMinus, CheckCircle2, Download, 
  Lock, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const projectId = parseInt(id);
  const [, setLocation] = useLocation();
  const [isDownloading, setIsDownloading] = useState(false);
  
  const { data: project, isLoading: projectLoading } = useGetProject(projectId);
  const { data: settlementsData } = useGetSettlements(projectId);
  const { deleteProject, removeMember, deleteExpense, closeProject } = useAppMutations();

  const isClosed = project?.status === "closed";

  if (projectLoading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-8">
          <div className="h-12 bg-white/50 rounded-xl w-1/3"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 h-96 bg-white/50 rounded-2xl"></div>
            <div className="h-96 bg-white/50 rounded-2xl"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout>
        <div className="text-center py-20">
          <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Project not found</h2>
          <Button onClick={() => setLocation("/")} variant="outline">Back to Home</Button>
        </div>
      </Layout>
    );
  }

  const handleDeleteProject = () => {
    deleteProject.mutate({ projectId }, {
      onSuccess: () => setLocation("/")
    });
  };

  const handleSubmitProject = () => {
    closeProject.mutate({ projectId });
  };

  const handleDownloadReport = async () => {
    if (!settlementsData) return;
    setIsDownloading(true);
    try {
      await generateProjectReport(project, settlementsData);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Layout>
      {/* Closed Banner */}
      {isClosed && (
        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-emerald-800">Project Submitted</p>
              <p className="text-sm text-emerald-600">This project is closed. All expenses have been recorded.</p>
            </div>
          </div>
          <Button
            onClick={handleDownloadReport}
            disabled={isDownloading || !settlementsData}
            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl gap-2 flex-shrink-0"
          >
            {isDownloading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</>
            ) : (
              <><Download className="w-4 h-4" /> Download Report</>
            )}
          </Button>
        </motion.div>
      )}

      {/* Header Section */}
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to projects
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-extrabold text-foreground tracking-tight">{project.name}</h1>
              {isClosed && (
                <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1 rounded-full border border-slate-200">
                  <Lock className="w-3 h-3" /> Closed
                </span>
              )}
            </div>
            <p className="text-muted-foreground mt-2 text-lg">{project.description || "Manage your shared expenses"}</p>
            <div className="flex items-center gap-4 mt-4 text-sm font-medium text-slate-500">
              <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {project.members.length}/5 Members</span>
              <span className="flex items-center gap-1.5"><Receipt className="w-4 h-4" /> {project.expenses.length} Expenses</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Submit Button - only when active */}
            {!isClosed && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    className="bg-primary hover:bg-primary/90 text-white rounded-xl gap-2"
                    disabled={closeProject.isPending}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Submit Project
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-2xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Submit this project?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will close the project. No new expenses or members can be added after submission.
                      You'll be able to download a full settlement report.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSubmitProject} className="bg-primary hover:bg-primary/90 rounded-xl">
                      Yes, submit project
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="text-destructive border-destructive/20 hover:bg-destructive/10 rounded-xl">
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the project
                    and remove all associated expenses and members.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteProject} className="bg-destructive hover:bg-destructive/90 rounded-xl">
                    Yes, delete project
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Expenses & Members */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Expenses Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            className="bg-card rounded-3xl p-6 sm:p-8 shadow-[var(--shadow-soft)] border border-border/40"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold font-display flex items-center gap-2">
                <Receipt className="w-6 h-6 text-primary" /> 
                Expenses
              </h2>
              {!isClosed && <CreateExpenseDialog projectId={projectId} members={project.members} />}
            </div>

            {project.expenses.length === 0 ? (
              <div className="text-center py-12 bg-muted/30 rounded-2xl border border-dashed border-border/60">
                <p className="text-muted-foreground font-medium">No expenses recorded yet.</p>
                {project.members.length === 0 && (
                  <p className="text-sm text-muted-foreground mt-1">Add members first before adding expenses.</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {project.expenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-4 rounded-2xl hover:bg-muted/50 transition-colors border border-transparent hover:border-border/50 group">
                    <div className="flex-1">
                      <h4 className="font-bold text-foreground text-lg">{expense.description}</h4>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        Paid by <span className="font-semibold text-primary/80">{expense.paidByName}</span> • {formatDate(expense.createdAt)}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {expense.splitAmong.map(mId => {
                          const mName = project.members.find(m => m.id === mId)?.name;
                          return mName ? (
                            <span key={mId} className="text-[10px] bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full font-medium">
                              {mName}
                            </span>
                          ) : null;
                        })}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      <div className="font-display font-bold text-xl">{formatRupees(expense.amount)}</div>
                      {!isClosed && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => deleteExpense.mutate({ projectId, expenseId: expense.id })}
                          disabled={deleteExpense.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Members Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-card rounded-3xl p-6 sm:p-8 shadow-[var(--shadow-soft)] border border-border/40"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold font-display flex items-center gap-2">
                <Users className="w-6 h-6 text-primary" /> 
                Members ({project.members.length}/5)
              </h2>
              {!isClosed && <AddMemberDialog projectId={projectId} currentCount={project.members.length} />}
            </div>

            {project.members.length === 0 ? (
              <div className="text-center py-8 bg-muted/30 rounded-2xl border border-dashed border-border/60">
                <p className="text-muted-foreground font-medium">Add friends to start splitting bills.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border border-border/40">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-foreground">{member.name}</span>
                    </div>
                    {!isClosed && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8 rounded-full"
                        onClick={() => removeMember.mutate({ projectId, memberId: member.id })}
                        disabled={removeMember.isPending}
                        title="Remove Member"
                      >
                        <UserMinus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>

        </div>

        {/* RIGHT COLUMN: Settlements */}
        <div className="lg:col-span-1">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-gradient-to-b from-primary/10 to-transparent rounded-3xl p-6 sm:p-8 shadow-[var(--shadow-soft)] border border-primary/20 sticky top-24"
          >
            <h2 className="text-2xl font-bold font-display flex items-center gap-2 mb-8">
              <Wallet className="w-6 h-6 text-primary" /> 
              Settlements
            </h2>

            {!settlementsData ? (
               <div className="animate-pulse space-y-4">
                 <div className="h-16 bg-white/60 rounded-xl"></div>
                 <div className="h-16 bg-white/60 rounded-xl"></div>
               </div>
            ) : (
              <>
                {/* How to settle up */}
                <div className="mb-8">
                  <h3 className="text-sm font-bold text-foreground/70 uppercase tracking-wider mb-4">How to settle up</h3>
                  {settlementsData.settlements.length === 0 ? (
                    <div className="bg-white/60 backdrop-blur rounded-2xl p-4 text-center border border-white">
                      <p className="font-medium text-primary">Everyone is settled up! 🎉</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {settlementsData.settlements.map((s, i) => (
                        <div key={i} className="flex items-center justify-between bg-white shadow-sm rounded-2xl p-4 border border-border/50">
                          <div className="flex items-center gap-2 text-sm font-medium">
                            <span className="font-bold text-foreground">{s.from}</span>
                            <ArrowRightCircle className="w-4 h-4 text-muted-foreground" />
                            <span className="font-bold text-foreground">{s.to}</span>
                          </div>
                          <div className="font-display font-bold text-primary">
                            {formatRupees(s.amount)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Balances Overview */}
                <div>
                  <h3 className="text-sm font-bold text-foreground/70 uppercase tracking-wider mb-4">Balances</h3>
                  <div className="space-y-3">
                    {settlementsData.balances.map((b) => (
                      <div key={b.memberId} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
                        <span className="font-medium">{b.memberName}</span>
                        <span className={`font-semibold ${b.balance > 0 ? 'text-emerald-600' : b.balance < 0 ? 'text-rose-500' : 'text-muted-foreground'}`}>
                          {b.balance > 0 ? '+' : ''}{formatRupees(b.balance)}
                        </span>
                      </div>
                    ))}
                    {settlementsData.balances.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-2">No active balances</p>
                    )}
                  </div>
                </div>

                {/* Download button inside settlements card for closed projects */}
                {isClosed && (
                  <div className="mt-8 pt-6 border-t border-primary/20">
                    <Button
                      onClick={handleDownloadReport}
                      disabled={isDownloading}
                      className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl gap-2"
                    >
                      {isDownloading ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Generating Report…</>
                      ) : (
                        <><Download className="w-4 h-4" /> Download Report (.jpg)</>
                      )}
                    </Button>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </div>

      </div>
    </Layout>
  );
}
