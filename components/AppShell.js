"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell, CalendarDays, ChevronsLeft, ChevronsRight, LayoutDashboard, ListChecks, LogOut,
  Menu, Moon, Plus, Search, Settings, Sun, X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn, formatDue, initials, isOverdue, todayStr } from "@/lib/utils";
import Logo from "./Logo";
import Popover from "./Popover";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: ListChecks },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/settings", label: "Settings", icon: Settings },
];

function SidebarContent({ collapsed, onNavigate, onToggle }) {
  const pathname = usePathname();
  const { tasks, user } = useApp();
  const open = tasks.filter((t) => t.status !== "done").length;
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 items-center border-b px-4", collapsed && "justify-center px-0")}>
        <Logo showText={!collapsed} />
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label="Main">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              title={collapsed ? label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
                active ? "bg-accent/10 text-accent dark:text-indigo-300" : "text-muted hover:bg-soft hover:text-ink",
                collapsed && "justify-center px-0"
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span className="flex-1">{label}</span>}
              {!collapsed && href === "/tasks" && <span className="rounded-md bg-soft px-1.5 py-0.5 text-xs text-muted">{open}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="border-t p-3">
        {onToggle && (
          <button onClick={onToggle} className={cn("mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-soft hover:text-ink", collapsed && "justify-center px-0")} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronsRight className="h-[18px] w-[18px]" /> : <><ChevronsLeft className="h-[18px] w-[18px]" /> Collapse</>}
          </button>
        )}
        <div className={cn("flex items-center gap-3 rounded-lg px-2 py-1.5", collapsed && "justify-center px-0")}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-white">{initials(user?.name)}</span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.name}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Header({ onMenu }) {
  const { user, tasks, search, setSearch, openTaskModal, resolvedTheme, setTheme, logout } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const today = todayStr();
  const alerts = tasks.filter((t) => t.status !== "done" && t.dueDate && t.dueDate <= today).sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const onSearch = (e) => {
    setSearch(e.target.value);
    if (e.target.value && pathname !== "/dashboard" && pathname !== "/tasks") router.push("/tasks");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-canvas/80 px-4 backdrop-blur sm:gap-3 sm:px-6 lg:px-8">
      <button onClick={onMenu} className="icon-btn" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
      <div className="relative max-w-md flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input value={search} onChange={onSearch} placeholder="Search tasks" aria-label="Search tasks" className="input bg-card pl-9" />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ink" aria-label="Clear search"><X className="h-3.5 w-3.5" /></button>
        )}
      </div>
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <button onClick={() => openTaskModal()} className="btn btn-primary">
          <Plus className="h-4 w-4" /> <span className="hidden sm:inline">New Task</span>
        </button>

        <Popover
          width="w-80"
          trigger={({ toggle }) => (
            <button onClick={toggle} className="icon-btn relative" aria-label="Notifications">
              <Bell className="h-[18px] w-[18px]" />
              {alerts.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-canvas" />}
            </button>
          )}
        >
          {({ close }) => (
            <div>
              <div className="border-b px-4 py-3 text-sm font-semibold">Notifications</div>
              {alerts.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-muted">Nothing due. You are all caught up.</p>
              ) : (
                <ul className="max-h-80 divide-y overflow-y-auto">
                  {alerts.slice(0, 8).map((t) => (
                    <li key={t.id}>
                      <button onClick={() => { close(); openTaskModal(t); }} className="flex w-full flex-col gap-0.5 px-4 py-3 text-left hover:bg-soft">
                        <span className="truncate text-sm font-medium">{t.title}</span>
                        <span className={cn("text-xs", isOverdue(t) ? "text-rose-500" : "text-muted")}>
                          {isOverdue(t) ? "Overdue since " : "Due "}{formatDue(t.dueDate).toLowerCase()}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Popover>

        <button onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} className="icon-btn" aria-label="Toggle theme">
          {resolvedTheme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>

        <Popover
          width="w-60"
          trigger={({ toggle }) => (
            <button onClick={toggle} className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-xs font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas" aria-label="Account menu">
              {initials(user?.name)}
            </button>
          )}
        >
          {({ close }) => (
            <div className="p-1.5">
              <div className="px-3 py-2">
                <p className="truncate text-sm font-medium">{user?.name}</p>
                <p className="truncate text-xs text-muted">{user?.email}</p>
              </div>
              <div className="my-1 border-t" />
              <Link href="/settings" onClick={close} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-soft"><Settings className="h-4 w-4 text-muted" /> Settings</Link>
              <button onClick={() => { close(); logout(); router.push("/login"); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-soft"><LogOut className="h-4 w-4 text-muted" /> Sign out</button>
            </div>
          )}
        </Popover>
      </div>
    </header>
  );
}

export default function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const onMenu = () => {
    if (typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches) setCollapsed((c) => !c);
    else setMobileOpen(true);
  };

  return (
    <div className="min-h-screen">
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden border-r bg-card transition-[width] duration-200 lg:block", collapsed ? "w-[68px]" : "w-64")}>
        <SidebarContent collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div key="ov" className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
            <motion.aside key="dr" className="fixed inset-y-0 left-0 z-50 w-72 border-r bg-card shadow-pop lg:hidden" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "tween", duration: 0.22 }}>
              <button onClick={() => setMobileOpen(false)} className="icon-btn absolute right-3 top-3.5" aria-label="Close menu"><X className="h-5 w-5" /></button>
              <SidebarContent collapsed={false} onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className={cn("transition-[padding] duration-200", collapsed ? "lg:pl-[68px]" : "lg:pl-64")}>
        <Header onMenu={onMenu} />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
