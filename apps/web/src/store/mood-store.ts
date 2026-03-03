import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MoodType, EnergyLevel, OnboardingData } from "@vibeverse/shared-types";

interface MoodState {
  currentMood: MoodType | null;
  energyLevel: EnergyLevel;
  onboardingComplete: boolean;
  onboardingData: OnboardingData | null;
  sessionId: string | null;

  // Actions
  setMood: (mood: MoodType) => void;
  setEnergyLevel: (level: EnergyLevel) => void;
  completeOnboarding: (data: OnboardingData) => void;
  setSessionId: (id: string | null) => void;
  resetMood: () => void;
}

export const useMoodStore = create<MoodState>()(
  persist(
    (set) => ({
      currentMood: null,
      energyLevel: 3,
      onboardingComplete: false,
      onboardingData: null,
      sessionId: null,

      setMood: (mood) => set({ currentMood: mood }),
      setEnergyLevel: (level) => set({ energyLevel: level }),
      completeOnboarding: (data) =>
        set({
          onboardingComplete: true,
          onboardingData: data,
          currentMood: data.currentMood,
          energyLevel: data.energyLevel,
        }),
      setSessionId: (id) => set({ sessionId: id }),
      resetMood: () => set({ currentMood: null, sessionId: null }),
    }),
    {
      name: "vibeverse-mood",
      partialize: (state) => ({
        onboardingComplete: state.onboardingComplete,
        onboardingData: state.onboardingData,
        energyLevel: state.energyLevel,
      }),
    }
  )
);
