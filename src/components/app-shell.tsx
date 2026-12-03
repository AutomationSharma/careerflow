"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Building2,
  CalendarDays,
  ChevronLeft,
  ClipboardCheck,
  FileText,
  Kanban,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
  X,
  BriefcaseBusiness,
  LayoutDashboard,
  ListTodo,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { logoutAction } from "@/app/auth/actions";

const navGroups = [
  {
    label: "WORKSPACE",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Applications", href: "/dashboard/applications", icon: BriefcaseBusiness },
      { label: "Kanban board", href: "/dashboard/board", icon: Kanban },
    ],
  },
  {
    label: "PLANNING",
    items: [
      { label: "Calendar", href: "/dashboard/calendar", icon: CalendarDays },
      { label: "Companies", href: "/dashboard/companies", icon: Building2 },
      { label: "Interviews", href: "/dashboard/interviews", icon: ClipboardCheck },
    ],
  },
  {
    label: "INSIGHTS",
    items: [
      { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
      { label: "Resumes", href: "/dashboard/resumes", icon: FileText },
      { label: "Tasks", href: "/dashboard/tasks", icon: ListTodo },
    ],
  },
];

export function AppShell({
  children,
  userName,
  userEmail,
}: {
  children: React.ReactNode;
  userName: string;
  userEmail?: string;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("careerflow-theme");
    const shouldUseDark =
      stored === "dark" ||
      (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", shouldUseDark);
    const frame = window.requestAnimationFrame(() => setDark(shouldUseDark));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("careerflow-theme", next ? "dark" : "light");
  }

  return (
    <div className="app-shell min-h-screen bg-[var(--background)]">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/35 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`app-shell-sidebar fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/5 bg-[var(--sidebar)] text-white transition-[width,transform] duration-200 ${
          collapsed ? "lg:w-[76px]" : "lg:w-[256px]"
        } ${mobileOpen ? "translate-x-0 w-[280px]" : "-translate-x-full w-[280px]"} lg:translate-x-0`}
      >
        <div className="flex h-18 items-center justify-between px-5">
            <Logo compact={collapsed} />
          <button
            type="button"
            aria-label="Close menu"
            className="grid size-9 place-items-center rounded-lg text-white/70 hover:bg-white/10 lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              {!collapsed && <p className="mb-2 px-3 text-[9px] font-semibold tracking-[.18em] text-white/35">{group.label}</p>}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href));
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={`flex h-10.5 items-center gap-3 rounded-[11px] px-3 text-[13px] ${
                        active
                          ? "bg-[linear-gradient(100deg,rgba(126,108,239,.28),rgba(126,108,239,.1))] font-semibold text-white shadow-[inset_2px_0_0_#a99cff]"
                          : "text-white/60 hover:bg-white/[0.07] hover:text-white"
                      } ${collapsed ? "lg:justify-center lg:px-0" : ""}`}
                    >
                      <Icon size={16} strokeWidth={active ? 2.1 : 1.8} />
                      <span className={collapsed ? "lg:hidden" : ""}>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/[0.07] p-3">
          <Link
            href="/dashboard/settings"
            className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-white/58 hover:bg-white/[0.07] hover:text-white ${
              collapsed ? "lg:justify-center lg:px-0" : ""
            }`}
          >
            <Settings size={17} />
            <span className={collapsed ? "lg:hidden" : ""}>Settings</span>
          </Link>
          <div className={`mt-2 flex items-center ${collapsed ? "lg:justify-center" : "px-1"}`}>
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#d79a72] text-xs font-bold">
              {userName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            {!collapsed && (
              <div className="ml-2.5 min-w-0">
                <p className="truncate text-xs font-semibold">{userName}</p>
                <p className="truncate text-[10px] text-white/45">{userEmail}</p>
              </div>
            )}
          </div>
          <form action={logoutAction} className={collapsed ? "mt-2" : "mt-2"}>
            <button
              type="submit"
              className={`h-9 w-full rounded-lg text-xs text-white/58 hover:bg-white/[0.07] hover:text-white ${
                collapsed ? "lg:px-0" : "px-3 text-left"
              }`}
            >
              {collapsed ? "Exit" : "Sign out"}
            </button>
          </form>
        </div>

        <button
          type="button"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed((value) => !value)}
          className="absolute -right-3 top-20 hidden size-6 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] shadow-sm lg:grid"
        >
          <ChevronLeft size={13} className={collapsed ? "rotate-180" : ""} />
        </button>
      </aside>

      <div className={`transition-[padding] ${collapsed ? "lg:pl-[76px]" : "lg:pl-[256px]"}`}>
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 shadow-[0_1px_8px_rgba(24,22,47,.03)] backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              className="grid size-9 place-items-center rounded-lg border border-[var(--border)] lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={18} />
            </button>
            <Link
              href="/dashboard/applications"
              aria-label="Search"
              className="hidden h-10 w-72 items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--muted)] hover:border-[var(--primary)] sm:flex"
            >
              <Search size={15} />
              <span>Search anything...</span>
              <kbd className="ml-auto rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px]">⌘ K</kbd>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={dark ? "Use light theme" : "Use dark theme"}
              onClick={toggleTheme}
              className="grid size-9 place-items-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-muted)]"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link
              href="/dashboard/settings"
              aria-label="Open profile"
              className="grid size-9 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)]"
            >
              <UserRound size={16} />
            </Link>
          </div>
        </header>
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
