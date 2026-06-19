"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  BarChart3,
  Users,
  CreditCard,
  Key,
  Settings,
  Brain,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useAppStore,
  SIDEBAR_WIDTH_COLLAPSED,
  SIDEBAR_WIDTH_EXPANDED,
} from "@/store/use-app-store";
import { useIsDesktop } from "@/hooks/use-media-query";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "AI Chat", icon: MessageSquare },
  { href: "/files", label: "Files", icon: FileText },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/team", label: "Team", icon: Users },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/api-keys", label: "API Keys", icon: Key },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const isDesktop = useIsDesktop();
  const {
    sidebarCollapsed,
    sidebarMobileOpen,
    toggleSidebar,
    setSidebarMobileOpen,
  } = useAppStore();

  const showLabels = isDesktop ? !sidebarCollapsed : true;
  const width = isDesktop
    ? sidebarCollapsed
      ? SIDEBAR_WIDTH_COLLAPSED
      : SIDEBAR_WIDTH_EXPANDED
    : SIDEBAR_WIDTH_EXPANDED;

  return (
    <aside
      style={{ width }}
      className={cn(
        "fixed left-0 top-0 z-50 flex h-screen h-[100dvh] flex-col border-r border-white/5 bg-[#0B0F19] shadow-xl",
        "transition-[transform,width] duration-300 ease-out",
        "lg:translate-x-0 lg:shadow-none",
        sidebarMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
      aria-label="Main navigation"
    >
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-white/5 px-3 sm:px-4">
        {showLabels ? (
          <Link
            href="/dashboard"
            className="flex min-w-0 items-center gap-2"
            onClick={() => !isDesktop && setSidebarMobileOpen(false)}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-600 to-blue-600">
              <Brain className="h-4 w-4 text-white" />
            </div>
            <span className="truncate font-bold gradient-text text-sm">NeuroFlow</span>
          </Link>
        ) : (
          <Link
            href="/dashboard"
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-600 to-blue-600"
            onClick={() => !isDesktop && setSidebarMobileOpen(false)}
          >
            <Brain className="h-4 w-4 text-white" />
          </Link>
        )}

        <div className="flex shrink-0 items-center gap-1">
          {isDesktop ? (
            <button
              type="button"
              onClick={toggleSidebar}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarMobileOpen(false)}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden p-2 sm:p-3">
        {navItems.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => !isDesktop && setSidebarMobileOpen(false)}
            >
              <div
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all",
                  showLabels ? "" : "justify-center px-2",
                  active
                    ? "bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-white border border-purple-500/30"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                )}
                title={!showLabels ? item.label : undefined}
              >
                <item.icon
                  className={cn("h-5 w-5 shrink-0", active && "text-purple-400")}
                />
                {showLabels && <span className="truncate">{item.label}</span>}
              </div>
            </Link>
          );
        })}
      </nav>

      {showLabels && (
        <div className="shrink-0 border-t border-white/5 p-3 sm:p-4">
          <p className="text-xs text-gray-600">Ctrl+K — quick commands</p>
        </div>
      )}
    </aside>
  );
}
