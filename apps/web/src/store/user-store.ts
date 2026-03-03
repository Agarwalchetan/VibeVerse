import { create } from "zustand";
import type { UserProfile, Achievement } from "@vibeverse/shared-types";

interface UserState {
  profile: UserProfile | null;
  achievements: Achievement[];
  isLoading: boolean;

  setProfile: (profile: UserProfile | null) => void;
  addAchievement: (achievement: Achievement) => void;
  setLoading: (loading: boolean) => void;
}

export const useUserStore = create<UserState>()((set) => ({
  profile: null,
  achievements: [],
  isLoading: false,

  setProfile: (profile) => set({ profile }),
  addAchievement: (achievement) =>
    set((state) => ({ achievements: [...state.achievements, achievement] })),
  setLoading: (isLoading) => set({ isLoading }),
}));
