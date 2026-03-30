import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useGetProject, useGetSettlements, type Expense } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { formatRupees, formatDate } from "@/lib/format";
import { AddMemberDialog } from "@/components/add-member-dialog";
import { CreateExpenseDialog } from "@/components/create-expense-dialog";
import { EditExpenseDialog } from "@/components/edit-expense-dialog";
import { MemberAvatar } from "@/components/member-avatar";
import { useAppMutations } from "@/hooks/use-app-mutations";
import { generateProjectReport } from "@/lib/generate-report";
import { 
  ArrowLeft, Trash2, Users, Receipt, ArrowRightCircle, 
  AlertCircle, Wallet, UserMinus, CheckCircle2, Download, 
  Lock, Loader2, Pencil, Copy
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
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  
  const { data: project, isLoading: projectLoading } = useGetProject(projectId);
  const { data: settlementsData } = useGetSettlements(projectId);
  const { deleteProject, removeMember, deleteExpense, closeProject, duplicateProject } = useAppMutations();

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
          className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl px-5 py-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="font-bold text-emerald-800">Project Submitted ✓</p>
              <p className="text-sm text-emerald-600">Closed — no further changes allowed.</p>
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Button
              onClick={() => duplicateProject.mutate({ projectId })}
              disabled={duplicateProject.isPending}
              variant="outline"
              className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 rounded-xl gap-2"
            >
              <Copy className="w-4 h-4" /> Duplicate
            </Button>
            <Button
              onClick={handleDownloadReport}
              disabled={isDownloading || !settlementsData}
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl gap-2"
            >
              {isDownloading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</> : <><Download className="w-4 h-4" /> Download Report</>}
            </Button>
          </div>
        </motion.div>
      )}

      {/* Header Section */}
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to projects
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-4xl font-black text-slate-800 tracking-tight">{project.name}</h1>
              {isClosed && (
                <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-500 text-xs font-bold px-3 py-1 rounded-full border border-slate-200">
                  <Lock className="w-3 h-3" /> Closed
                </span>
              )}
            </div>
            <p className="text-muted-foreground mt-2 text-lg">{project.description || "Manage your shared expenses"}</p>
            <div className="flex items-center gap-4 mt-3 text-sm font-semibold text-slate-500">
              <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {project.members.length}/5 Members</span>
              <span className="flex items-center gap-1.5"><Receipt className="w-4 h-4" /> {project.expenses.length} Expenses</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 flex-wrap">
            {!isClosed && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl gap-2 shadow-md shadow-teal-200" disabled={closeProject.isPending}>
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
                    <AlertDialogAction onClick={() => closeProject.mutate({ projectId })} className="bg-primary hover:bg-primary/90 rounded-xl">
                      Yes, submit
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
                  <AlertDialogTitle>Delete this project?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. All expenses and member links will be permanently deleted.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteProject} className="bg-destructive hover:bg-destructive/90 rounded-xl">
                    Yes, delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Expenses Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-teal-600" /> Expenses
              </h2>
              {!isClosed && <CreateExpenseDialog projectId={projectId} members={project.members} />}
            </div>

            {project.expenses.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                <div className="text-4xl mb-2">🧾</div>
                <p className="text-slate-500 font-medium">No expenses yet.</p>
                {project.members.length === 0 && (
                  <p className="text-xs text-slate-400 mt-1">Add members first, then log expenses.</p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {project.expenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Receipt className="w-4 h-4 text-teal-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-800 truncate">{expense.description}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Paid by <span className="font-semibold text-teal-700">{expense.paidByName}</span> · {formatDate(expense.createdAt)}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {expense.splitAmong.map(mId => {
                            const m = project.members.find(m => m.id === mId);
                            return m ? (
                              <span key={mId} className="inline-flex items-center gap-1 text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-semibold border border-teal-100">
                                {m.name}
                              </span>
                            ) : null;
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-right pl-2">
                      <div className="font-black text-lg text-slate-800">{formatRupees(expense.amount)}</div>
                      {!isClosed && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost" size="icon"
                            className="text-muted-foreground hover:text-primary h-8 w-8"
                            onClick={() => setEditingExpense(expense)}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost" size="icon"
                            className="text-muted-foreground hover:text-destructive h-8 w-8"
                            onClick={() => deleteExpense.mutate({ projectId, expenseId: expense.id })}
                            disabled={deleteExpense.isPending}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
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
            className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-teal-600" /> Members ({project.members.length}/5)
              </h2>
              {!isClosed && <AddMemberDialog projectId={projectId} currentCount={project.members.length} existingMembers={project.members} />}
            </div>

            {project.members.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                <div className="text-4xl mb-2">👥</div>
                <p className="text-slate-500 font-medium">Add friends to start splitting.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {project.members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-200 transition-colors group">
                    <div className="flex items-center gap-3">
                      <MemberAvatar name={member.name} size={40} />
                      <span className="font-bold text-slate-700">{member.name}</span>
                    </div>
                    {!isClosed && (
                      <Button
                        variant="ghost" size="icon"
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeMember.mutate({ projectId, memberId: member.id })}
                        disabled={removeMember.isPending}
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
            className="rounded-3xl p-6 sm:p-8 shadow-sm border border-teal-100 sticky top-24"
            style={{ background: "linear-gradient(160deg, #f0fdf4 0%, #ecfdf5 100%)" }}
          >
            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2 mb-6">
              <Wallet className="w-5 h-5 text-teal-600" /> Settlements
            </h2>

            {!settlementsData ? (
              <div className="animate-pulse space-y-3">
                <div className="h-16 bg-white/60 rounded-xl"></div>
                <div className="h-16 bg-white/60 rounded-xl"></div>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">How to settle up</h3>
                  {settlementsData.settlements.length === 0 ? (
                    <div className="bg-white rounded-2xl p-4 text-center border border-teal-100 shadow-sm">
                      <div className="text-2xl mb-1">🎉</div>
                      <p className="font-bold text-teal-700 text-sm">Everyone is settled up!</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {settlementsData.settlements.map((s, i) => (
                        <div key={i} className="flex items-center justify-between bg-white shadow-sm rounded-2xl p-3 border border-teal-50">
                          <div className="flex items-center gap-1.5 text-sm font-semibold min-w-0 overflow-hidden">
                            <span className="font-black text-slate-700 truncate max-w-[70px]">{s.from}</span>
                            <ArrowRightCircle className="w-4 h-4 text-teal-400 flex-shrink-0" />
                            <span className="font-black text-slate-700 truncate max-w-[70px]">{s.to}</span>
                          </div>
                          <div className="font-black text-teal-700 text-sm flex-shrink-0 ml-2">
                            {formatRupees(s.amount)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Balances</h3>
                  <div className="space-y-2">
                    {settlementsData.balances.map((b) => (
                      <div key={b.memberId} className="flex items-center justify-between py-2 border-b border-teal-100/60 last:border-0">
                        <div className="flex items-center gap-2">
                          <MemberAvatar name={b.memberName} size={28} />
                          <span className="font-semibold text-slate-700 text-sm">{b.memberName}</span>
                        </div>
                        <span className={`font-black text-sm ${b.balance > 0 ? 'text-emerald-600' : b.balance < 0 ? 'text-rose-500' : 'text-slate-400'}`}>
                          {b.balance > 0 ? '+' : ''}{formatRupees(b.balance)}
                        </span>
                      </div>
                    ))}
                    {settlementsData.balances.length === 0 && (
                      <p className="text-sm text-slate-400 text-center py-2">No balances yet</p>
                    )}
                  </div>
                </div>

                {isClosed && (
                  <div className="mt-6 pt-5 border-t border-teal-100">
                    <Button
                      onClick={handleDownloadReport}
                      disabled={isDownloading}
                      className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl gap-2 shadow-md shadow-teal-200"
                    >
                      {isDownloading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</> : <><Download className="w-4 h-4" /> Download Report (.jpg)</>}
                    </Button>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </div>
      </div>

      {/* Edit Expense Dialog */}
      <EditExpenseDialog
        projectId={projectId}
        members={project.members}
        expense={editingExpense}
        open={editingExpense !== null}
        onOpenChange={(open) => { if (!open) setEditingExpense(null); }}
      />
    </Layout>
  );
}
