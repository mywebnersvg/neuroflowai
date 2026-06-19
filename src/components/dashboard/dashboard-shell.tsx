"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import {
  useAppStore,
  SIDEBAR_WIDTH_COLLAPSED,
  SIDEBAR_WIDTH_EXPANDED,
  TOPBAR_HEIGHT,
} from "@/store/use-app-store";
import { useIsDesktop } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDesktop = useIsDesktop();
  const { sidebarCollapsed, sidebarMobileOpen, setSidebarMobileOpen } = useAppStore();

  const sidebarWidth = sidebarCollapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED;

  useEffect(() => {
    setSidebarMobileOpen(false);
  }, [pathname, setSidebarMobileOpen]);

  useEffect(() => {
    if (isDesktop) setSidebarMobileOpen(false);
  }, [isDesktop, setSidebarMobileOpen]);

  useEffect(() => {
    document.body.style.overflow = sidebarMobileOpen && !isDesktop ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarMobileOpen, isDesktop]);

  return (
    <div
      className="min-h-screen min-h-[100dvh] bg-[#0B0F19]"
      style={
        {
          "--sidebar-width": `${sidebarWidth}px`,
          "--topbar-height": `${TOPBAR_HEIGHT}px`,
        } as React.CSSProperties
      }
    >
      {sidebarMobileOpen && !isDesktop && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarMobileOpen(false)}
        />
      )}

      <Sidebar />

      <div
        className={cn(
          "flex min-h-screen min-h-[100dvh] min-w-0 flex-col transition-[margin] duration-300 ease-out",
          "lg:ml-[var(--sidebar-width)]"
        )}
      >
        <Topbar />
        <main
          className={cn(
            "min-w-0 flex-1",
            "px-3 py-4 sm:px-5 md:px-6",
            "max-w-full overflow-x-hidden"
          )}
        >
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
