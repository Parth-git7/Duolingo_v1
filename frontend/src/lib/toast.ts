import { create } from "zustand";

export type ToastTone = "success" | "error" | "info";
interface ToastItem { id: number; message: string; tone: ToastTone }

interface ToastState {
  items: ToastItem[];
  push: (message: string, tone?: ToastTone, ms?: number) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set, get) => ({
  items: [],
  push: (message, tone = "info", ms = 3200) => {
    const id = nextId++;
    set((s) => ({ items: [...s.items.slice(-2), { id, message, tone }] })); // keep at most 3 on screen
    setTimeout(() => get().dismiss(id), ms);
  },
  dismiss: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
}));

export const toast = {
  success: (m: string) => useToastStore.getState().push(m, "success"),
  error: (m: string) => useToastStore.getState().push(m, "error"),
  info: (m: string) => useToastStore.getState().push(m, "info"),
};