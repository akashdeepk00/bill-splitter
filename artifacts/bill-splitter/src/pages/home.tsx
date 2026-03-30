import { useListProjects } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { CreateProjectDialog } from "@/components/create-project-dialog";
import { formatRupees } from "@/lib/format";
import { Users, ReceiptText, ArrowRight, Sparkles, Lock } from "lucide-react";
import { motion } from "framer-motion";

const CARD_GRADIENTS = [
  "linear-gradient(135deg, #0d9488 0%, #059669 100%)",
  "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
  "linear-gradient(135deg, #ea580c 0%, #dc2626 100%)",
  "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
  "linear-gradient(135deg, #d97706 0%, #b45309 100%)",
  "linear-gradient(135deg, #db2777 0%, #be185d 100%)",
];

export function Home() {
  const { data: projects, isLoading } = useListProjects();

  return (
    <Layout>
      {/* Hero header */}
      <div className="mb-10">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-5 h-5 text-teal-500" />
              <span className="text-sm font-semibold text-teal-600 uppercase tracking-wider">Your Projects</span>
            </div>
            <h1 className="text-5xl font-black text-slate-800 tracking-tight leading-tight">
              Split bills,<br /><span className="text-teal-600">zero drama.</span>
            </h1>
          </div>
          <CreateProjectDialog />
        </motion.div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-52 rounded-3xl animate-pulse" style={{ background: "linear-gradient(135deg, #e2e8f0, #cbd5e1)" }} />
          ))}
        </div>
      ) : projects?.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-24 bg-white/70 rounded-3xl border-2 border-dashed border-teal-200 backdrop-blur-sm"
        >
          <div className="text-6xl mb-4">🧾</div>
          <h3 className="text-3xl font-black text-slate-700 mb-2">No projects yet!</h3>
          <p className="text-slate-500 max-w-sm mx-auto mb-8 text-sm">
            Group trips, shared meals, events — track and split any expense with up to 5 people.
          </p>
          <CreateProjectDialog />
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map((project, index) => {
            const gradient = CARD_GRADIENTS[index % CARD_GRADIENTS.length];
            const isClosed = project.status === "closed";
            return (
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                key={project.id}
                whileHover={{ y: -6, scale: 1.02 }}
              >
                <Link href={`/projects/${project.id}`}>
                  <div
                    className="rounded-3xl p-6 cursor-pointer h-full flex flex-col shadow-lg hover:shadow-2xl transition-all duration-300 relative overflow-hidden"
                    style={{ background: isClosed ? "linear-gradient(135deg, #64748b 0%, #475569 100%)" : gradient }}
                  >
                    {/* Decorative circle */}
                    <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
                    <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10" />

                    <div className="flex-1 relative z-10">
                      {isClosed && (
                        <div className="inline-flex items-center gap-1 bg-white/20 text-white text-xs font-bold px-2.5 py-1 rounded-full mb-3 backdrop-blur-sm">
                          <Lock className="w-3 h-3" /> Closed
                        </div>
                      )}
                      <h3 className="text-xl font-black text-white mb-1 line-clamp-1 drop-shadow-sm">
                        {project.name}
                      </h3>
                      <p className="text-sm text-white/75 line-clamp-2 h-10">
                        {project.description || "No description provided."}
                      </p>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-white/20 flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-4 text-sm text-white/80 font-semibold">
                        <div className="flex items-center gap-1.5">
                          <Users className="w-4 h-4" />
                          <span>{project.memberCount}/5</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-white font-bold">
                          <ReceiptText className="w-4 h-4" />
                          <span>{formatRupees(project.totalExpenses)}</span>
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                        <ArrowRight className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
