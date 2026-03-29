import { useListProjects } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { CreateProjectDialog } from "@/components/create-project-dialog";
import { formatRupees, formatDate } from "@/lib/format";
import { Users, ReceiptText, ArrowRight, FolderOpen } from "lucide-react";
import { motion } from "framer-motion";

export function Home() {
  const { data: projects, isLoading } = useListProjects();

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-foreground tracking-tight">Your Projects</h1>
          <p className="text-muted-foreground mt-1">Manage your shared expenses and trips</p>
        </div>
        <CreateProjectDialog />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-white rounded-2xl animate-pulse shadow-sm" />
          ))}
        </div>
      ) : projects?.length === 0 ? (
        <div className="text-center py-24 bg-white/50 rounded-3xl border border-dashed border-border/50 backdrop-blur-sm">
          <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FolderOpen className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-2">No projects yet</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            Create your first project to start tracking shared expenses with up to 5 friends.
          </p>
          <CreateProjectDialog />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map((project, index) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              key={project.id}
            >
              <Link href={`/projects/${project.id}`}>
                <div className="bg-card rounded-2xl p-6 border border-border/40 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-hover)] hover:-translate-y-1 hover:border-primary/20 transition-all duration-300 cursor-pointer h-full flex flex-col group">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 h-10">
                      {project.description || "No description provided."}
                    </p>
                  </div>
                  
                  <div className="pt-4 border-t border-border/50 flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4" />
                        <span>{project.memberCount}/5</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-foreground">
                        <ReceiptText className="w-4 h-4 text-primary" />
                        <span>{formatRupees(project.totalExpenses)}</span>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </Layout>
  );
}
