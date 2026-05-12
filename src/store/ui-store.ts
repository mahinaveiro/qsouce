"use client";

import { create } from "zustand";

export interface Toast {
  id: string;
  title: string;
  detail?: string;
  tone?: "default" | "success" | "danger";
}

interface UiState {
  drawerOpen: boolean;
  accountOpen: boolean;
  searchOpen: boolean;
  toasts: Toast[];
  setDrawerOpen: (open: boolean) => void;
  setAccountOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  drawerOpen: false,
  accountOpen: false,
  searchOpen: false,
  toasts: [],
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
  setAccountOpen: (accountOpen) => set({ accountOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  addToast: (toast) =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        { ...toast, id: `${Date.now()}-${Math.random().toString(16).slice(2)}` },
      ].slice(-4),
    })),
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));

