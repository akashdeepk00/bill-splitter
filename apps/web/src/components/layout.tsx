import { Link } from "wouter";
import { Zap } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 40%, #f0fdfa 100%)" }}>
      <header className="sticky top-0 z-50 w-full border-b border-teal-100/80 backdrop-blur-md" style={{ background: "linear-gradient(90deg, rgba(13,148,136,0.95) 0%, rgba(5,150,105,0.95) 100%)" }}>
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="bg-white/20 p-1.5 rounded-xl group-hover:bg-white/30 transition-all rotate-0 group-hover:rotate-12 duration-300">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-black text-xl tracking-tight text-white drop-shadow">
              Split<span className="text-yellow-300">Ease</span>
            </span>
          </Link>
          <span className="text-white/60 text-xs font-medium tracking-wide hidden sm:block">by Akashdeep</span>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        {children}
      </main>
      <footer className="text-center py-4 text-xs text-teal-700/60 font-medium">
        Created by <span className="font-bold text-teal-700">Akashdeep</span> · Powered by SplitEase
      </footer>
    </div>
  );
}
