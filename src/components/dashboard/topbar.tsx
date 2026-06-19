"use client";

import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Search, Bell, ChevronDown, Command, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/use-app-store";
import { cn } from "@/lib/utils";

const breadcrumbs: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/chat": "AI Chat",
  "/files": "Files",
  "/analytics": "Analytics",
  "/team": "Team",
  "/billing": "Billing",
  "/api-keys": "API Keys",
  "/settings": "Settings",
};

export function Topbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { setCommandPaletteOpen, toggleSidebarMobile, notifications } = useAppStore();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 w-full shrink-0 items-center justify-between gap-2",
        "border-b border-white/5 bg-[#0B0F19]/95 px-3 backdrop-blur-xl sm:gap-3 sm:px-4 md:px-6"
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={toggleSidebarMobile}
          className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h1 className="truncate text-base font-semibold text-white sm:text-lg">
          {breadcrumbs[pathname] || "Dashboard"}
        </h1>

        <div className="relative hidden min-w-0 flex-1 md:block md:max-w-xs lg:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <Input placeholder="Search..." className="h-9 w-full pl-10" />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2 md:gap-3">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs text-gray-400 hover:text-white sm:flex"
        >
          <Command className="h-3 w-3" />
          <span className="hidden lg:inline">Ctrl+K</span>
        </button>

        <select className="hidden max-w-[120px] truncate rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs text-gray-300 lg:block lg:max-w-none lg:px-3 lg:text-sm">
          <option>My Workspace</option>
          <option>Team Alpha</option>
        </select>

        <ThemeToggle />

        <button
          type="button"
          className="relative rounded-lg p-2 text-gray-400 hover:bg-white/5"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-purple-600 text-[10px] text-white">
              {unread}
            </span>
          )}
        </button>

        <div className="relative group">
          <button
            type="button"
            className="flex max-w-[140px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2 py-1.5 hover:border-purple-500/30 sm:max-w-[180px] sm:gap-2 sm:px-3"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-xs font-bold">
              {session?.user?.name?.[0] || "U"}
            </div>
            <span className="hidden truncate text-sm text-gray-300 sm:block">
              {session?.user?.name || "User"}
            </span>
            <ChevronDown className="hidden h-4 w-4 shrink-0 text-gray-500 sm:block" />
          </button>
          <div className="invisible absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-white/10 bg-[#111827] py-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
            <p className="truncate px-4 py-2 text-xs text-gray-500">{session?.user?.email}</p>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-white/5"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
