import { CheckCircle2, TrendingUp } from "lucide-react";
import Logo from "./Logo";

function PreviewCard() {
  const rows = [
    { t: "Finalize Q1 product roadmap", p: "bg-rose-500", d: false },
    { t: "Review onboarding pull requests", p: "bg-amber-500", d: false },
    { t: "Weekly team sync notes", p: "bg-emerald-500", d: true },
  ];
  return (
    <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-white">This week</p>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-xs text-emerald-200"><TrendingUp className="h-3 w-3" /> 72%</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full w-[72%] rounded-full bg-white" /></div>
      <ul className="mt-4 space-y-2.5">
        {rows.map((r) => (
          <li key={r.t} className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-2.5">
            <CheckCircle2 className={`h-4 w-4 ${r.d ? "text-emerald-300" : "text-white/40"}`} />
            <span className={`flex-1 truncate text-sm text-white ${r.d ? "line-through opacity-60" : ""}`}>{r.t}</span>
            <span className={`h-2 w-2 rounded-full ${r.p}`} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AuthShell({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#312E81] p-12 lg:flex">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent/60 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />
        <div className="relative"><Logo light /></div>
        <div className="relative space-y-10">
          <div>
            <h1 className="max-w-md text-4xl font-semibold leading-tight tracking-tight text-white">Plan the week. Finish what matters.</h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-indigo-100/80">One calm place for your tasks, deadlines and focus time, across work, study and life.</p>
          </div>
          <PreviewCard />
        </div>
        <p className="relative text-sm text-indigo-200/70">Your tasks stay in this browser. No account server needed.</p>
      </aside>
      <main className="flex items-center justify-center bg-canvas px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          {children}
        </div>
      </main>
    </div>
  );
}
