import { useUserStore } from "../../../apps/web/src/store/user-store";
import type { UserProfile, Achievement } from "@vibeverse/shared-types";

// Reset store state between tests
beforeEach(() => {
  useUserStore.setState({
    profile: null,
    achievements: [],
    isLoading: false,
  });
});

const makeProfile = (overrides = {}): UserProfile => ({
  id: "user-1",
  username: "testuser",
  personalityType: "ambivert",
  musicPreferences: ["lofi"],
  baselineEnergy: 3,
  isAnonymous: false,
  isVerified: false,
  level: 1,
  xp: 0,
  createdAt: new Date(),
  ...overrides,
});

const makeAchievement = (overrides = {}): Achievement => ({
  id: "ach-1",
  type: "first_session",
  name: "First Session",
  description: "Completed your first mood session",
  xpReward: 50,
  ...overrides,
});

describe("useUserStore — initial state", () => {
  it("should have null profile", () => {
    expect(useUserStore.getState().profile).toBeNull();
  });

  it("should have empty achievements", () => {
    expect(useUserStore.getState().achievements).toEqual([]);
  });

  it("should not be loading", () => {
    expect(useUserStore.getState().isLoading).toBe(false);
  });
});

describe("useUserStore — setProfile", () => {
  it("should set a profile", () => {
    const profile = makeProfile();
    useUserStore.getState().setProfile(profile);
    expect(useUserStore.getState().profile).toEqual(profile);
  });

  it("should update to a new profile", () => {
    useUserStore.getState().setProfile(makeProfile({ username: "alice" }));
    useUserStore.getState().setProfile(makeProfile({ username: "bob" }));
    expect(useUserStore.getState().profile?.username).toBe("bob");
  });

  it("should clear the profile when set to null", () => {
    useUserStore.getState().setProfile(makeProfile());
    useUserStore.getState().setProfile(null);
    expect(useUserStore.getState().profile).toBeNull();
  });
});

describe("useUserStore — addAchievement", () => {
  it("should add an achievement to the list", () => {
    const ach = makeAchievement();
    useUserStore.getState().addAchievement(ach);
    expect(useUserStore.getState().achievements).toHaveLength(1);
    expect(useUserStore.getState().achievements[0]).toEqual(ach);
  });

  it("should accumulate multiple achievements", () => {
    useUserStore.getState().addAchievement(makeAchievement({ id: "ach-1" }));
    useUserStore.getState().addAchievement(makeAchievement({ id: "ach-2", type: "first_room" }));
    expect(useUserStore.getState().achievements).toHaveLength(2);
  });

  it("should not replace existing achievements when adding new ones", () => {
    useUserStore.getState().addAchievement(makeAchievement({ id: "ach-original" }));
    useUserStore.getState().addAchievement(makeAchievement({ id: "ach-new" }));

    const ids = useUserStore.getState().achievements.map((a) => a.id);
    expect(ids).toContain("ach-original");
    expect(ids).toContain("ach-new");
  });
});

describe("useUserStore — setLoading", () => {
  it("should set isLoading to true", () => {
    useUserStore.getState().setLoading(true);
    expect(useUserStore.getState().isLoading).toBe(true);
  });

  it("should set isLoading to false", () => {
    useUserStore.getState().setLoading(true);
    useUserStore.getState().setLoading(false);
    expect(useUserStore.getState().isLoading).toBe(false);
  });
});
