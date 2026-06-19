import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Notification, Workspace } from "@/types";

export const SIDEBAR_WIDTH_EXPANDED = 260;
export const SIDEBAR_WIDTH_COLLAPSED = 72;
export const TOPBAR_HEIGHT = 64;

interface AppState {
  sidebarCollapsed: boolean;
  sidebarMobileOpen: boolean;
  activeWorkspace: Workspace | null;
  workspaces: Workspace[];
  notifications: Notification[];
  commandPaletteOpen: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  setSidebarMobileOpen: (v: boolean) => void;
  toggleSidebarMobile: () => void;
  setActiveWorkspace: (w: Workspace | null) => void;
  setWorkspaces: (w: Workspace[]) => void;
  setNotifications: (n: Notification[]) => void;
  markNotificationRead: (id: string) => void;
  setCommandPaletteOpen: (v: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      sidebarMobileOpen: false,
      activeWorkspace: null,
      workspaces: [],
      notifications: [],
      commandPaletteOpen: false,
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      setSidebarMobileOpen: (v) => set({ sidebarMobileOpen: v }),
      toggleSidebarMobile: () =>
        set((s) => ({ sidebarMobileOpen: !s.sidebarMobileOpen })),
      setActiveWorkspace: (w) => set({ activeWorkspace: w }),
      setWorkspaces: (w) => set({ workspaces: w }),
      setNotifications: (n) => set({ notifications: n }),
      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),
      setCommandPaletteOpen: (v) => set({ commandPaletteOpen: v }),
    }),
    { name: "neuroflow-app", partialize: (s) => ({ sidebarCollapsed: s.sidebarCollapsed }) }
  )
);
