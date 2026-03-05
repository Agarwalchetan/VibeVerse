import { useMoodStore } from "../../../apps/web/src/store/mood-store";
import type { OnboardingData } from "@vibeverse/shared-types";

// Reset store state between tests
beforeEach(() => {
  useMoodStore.setState({
    currentMood: null,
    energyLevel: 3,
    onboardingComplete: false,
    onboardingData: null,
    sessionId: null,
  });
});

describe("useMoodStore — initial state", () => {
  it("should have null currentMood", () => {
    expect(useMoodStore.getState().currentMood).toBeNull();
  });

  it("should have energyLevel of 3", () => {
    expect(useMoodStore.getState().energyLevel).toBe(3);
  });

  it("should have onboardingComplete as false", () => {
    expect(useMoodStore.getState().onboardingComplete).toBe(false);
  });

  it("should have null sessionId", () => {
    expect(useMoodStore.getState().sessionId).toBeNull();
  });
});

describe("useMoodStore — setMood", () => {
  it("should set currentMood", () => {
    useMoodStore.getState().setMood("happy");
    expect(useMoodStore.getState().currentMood).toBe("happy");
  });

  it("should replace previous mood", () => {
    useMoodStore.getState().setMood("calm");
    useMoodStore.getState().setMood("anxious");
    expect(useMoodStore.getState().currentMood).toBe("anxious");
  });

  it("should not affect other state fields", () => {
    useMoodStore.getState().setMood("excited");
    expect(useMoodStore.getState().energyLevel).toBe(3);
    expect(useMoodStore.getState().onboardingComplete).toBe(false);
  });
});

describe("useMoodStore — setEnergyLevel", () => {
  it("should set energyLevel", () => {
    useMoodStore.getState().setEnergyLevel(5);
    expect(useMoodStore.getState().energyLevel).toBe(5);
  });

  it("should replace previous energy level", () => {
    useMoodStore.getState().setEnergyLevel(2);
    useMoodStore.getState().setEnergyLevel(4);
    expect(useMoodStore.getState().energyLevel).toBe(4);
  });
});

describe("useMoodStore — completeOnboarding", () => {
  const onboardingData: OnboardingData = {
    currentMood: "calm",
    energyLevel: 2,
    personalityType: "introvert",
    musicPreferences: ["lofi"],
    helpStrategies: ["breathing"],
  };

  it("should set onboardingComplete to true", () => {
    useMoodStore.getState().completeOnboarding(onboardingData);
    expect(useMoodStore.getState().onboardingComplete).toBe(true);
  });

  it("should store the onboarding data", () => {
    useMoodStore.getState().completeOnboarding(onboardingData);
    expect(useMoodStore.getState().onboardingData).toEqual(onboardingData);
  });

  it("should set currentMood from onboarding data", () => {
    useMoodStore.getState().completeOnboarding(onboardingData);
    expect(useMoodStore.getState().currentMood).toBe("calm");
  });

  it("should set energyLevel from onboarding data", () => {
    useMoodStore.getState().completeOnboarding(onboardingData);
    expect(useMoodStore.getState().energyLevel).toBe(2);
  });
});

describe("useMoodStore — setSessionId", () => {
  it("should set sessionId", () => {
    useMoodStore.getState().setSessionId("session-abc");
    expect(useMoodStore.getState().sessionId).toBe("session-abc");
  });

  it("should clear sessionId when set to null", () => {
    useMoodStore.getState().setSessionId("session-abc");
    useMoodStore.getState().setSessionId(null);
    expect(useMoodStore.getState().sessionId).toBeNull();
  });
});

describe("useMoodStore — resetMood", () => {
  it("should reset currentMood to null", () => {
    useMoodStore.getState().setMood("happy");
    useMoodStore.getState().resetMood();
    expect(useMoodStore.getState().currentMood).toBeNull();
  });

  it("should reset sessionId to null", () => {
    useMoodStore.getState().setSessionId("session-1");
    useMoodStore.getState().resetMood();
    expect(useMoodStore.getState().sessionId).toBeNull();
  });

  it("should not reset energyLevel or onboarding data", () => {
    const onboardingData: OnboardingData = {
      currentMood: "excited",
      energyLevel: 5,
      personalityType: "extrovert",
      musicPreferences: ["pop"],
      helpStrategies: [],
    };
    useMoodStore.getState().completeOnboarding(onboardingData);
    useMoodStore.getState().resetMood();

    expect(useMoodStore.getState().onboardingComplete).toBe(true);
    expect(useMoodStore.getState().energyLevel).toBe(5);
  });
});
