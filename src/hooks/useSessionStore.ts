import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Teacher } from "@/types/attendance";

interface SessionState {
  accessGranted: boolean;
  isAdmin: boolean;
  currentTeacher: Teacher | null;
  grantAccess: (isAdmin: boolean) => void;
  selectTeacher: (teacher: Teacher) => void;
  resetTeacher: () => void;
  logout: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      accessGranted: false,
      isAdmin: false,
      currentTeacher: null,
      grantAccess: (isAdmin) => set({ accessGranted: true, isAdmin }),
      selectTeacher: (teacher) => set({ currentTeacher: teacher }),
      resetTeacher: () => set({ currentTeacher: null }),
      logout: () => set({ accessGranted: false, isAdmin: false, currentTeacher: null }),
    }),
    { name: "attendance-session" },
  ),
);
