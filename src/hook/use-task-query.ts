// src/store/use-task-modal.ts
import { create } from "zustand";

interface TaskModalState {
  isOpen: boolean;
  openTask: () => void;
  closeTask: () => void;
}

export const useTaskModal = create<TaskModalState>((set) => ({
  isOpen: false,
  openTask: () => set({ isOpen: true }),
  closeTask: () => set({ isOpen: false }),
}));
