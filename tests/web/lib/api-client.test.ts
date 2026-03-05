/**
 * Tests for the web api-client.
 * We spy on global.fetch to avoid real network calls.
 */

import {
  generateSession,
  completeSession,
  getUserSessions,
  getRooms,
  getRoom,
  createRoom,
  joinRoom,
  getUserAnalytics,
  getMe,
  submitOnboarding,
} from "../../../apps/web/src/lib/api-client";

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function mockFetchOk(body: unknown) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(body),
  }) as jest.Mock;
}

function mockFetchError(status: number, errorBody: unknown) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status,
    statusText: "Error",
    json: () => Promise.resolve(errorBody),
  }) as jest.Mock;
}

// ─── generateSession ──────────────────────────────────────────────────────────

describe("generateSession", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should POST to /api/sessions", async () => {
    mockFetchOk({ session: { id: "s-1" } });

    await generateSession({ userId: "u-1", mood: "calm", energyLevel: 3 });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/sessions"),
      expect.objectContaining({ method: "POST" })
    );
  });

  it("should include Content-Type: application/json", async () => {
    mockFetchOk({ session: {} });

    await generateSession({ userId: "u-1", mood: "happy", energyLevel: 4 });

    const [, options] = (global.fetch as jest.Mock).mock.calls[0];
    expect(options.headers["Content-Type"]).toBe("application/json");
  });

  it("should include Authorization header when token is provided", async () => {
    mockFetchOk({ session: {} });

    await generateSession({ userId: "u-1", mood: "calm", energyLevel: 3 }, "my-token");

    const [, options] = (global.fetch as jest.Mock).mock.calls[0];
    expect(options.headers["Authorization"]).toBe("Bearer my-token");
  });

  it("should return the parsed response body", async () => {
    const session = { id: "s-1", mood: "calm" };
    mockFetchOk({ session });

    const result = await generateSession({ userId: "u-1", mood: "calm", energyLevel: 3 });

    expect(result).toEqual({ session });
  });

  it("should throw an error when response is not ok", async () => {
    mockFetchError(400, { error: "Bad request" });

    await expect(
      generateSession({ userId: "u-1", mood: "calm", energyLevel: 3 })
    ).rejects.toThrow("Bad request");
  });
});

// ─── completeSession ──────────────────────────────────────────────────────────

describe("completeSession", () => {
  it("should PATCH to /api/sessions/:id/complete", async () => {
    mockFetchOk({ session: { completed: true } });

    await completeSession("session-123");

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/sessions/session-123/complete"),
      expect.objectContaining({ method: "PATCH" })
    );
  });
});

// ─── getUserSessions ──────────────────────────────────────────────────────────

describe("getUserSessions", () => {
  it("should GET /api/sessions/user/:userId", async () => {
    mockFetchOk({ sessions: [] });

    await getUserSessions("user-1");

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/sessions/user/user-1"),
      expect.any(Object)
    );
  });
});

// ─── getRooms ─────────────────────────────────────────────────────────────────

describe("getRooms", () => {
  it("should GET /api/rooms", async () => {
    mockFetchOk({ rooms: [] });

    await getRooms();

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/rooms"),
      expect.any(Object)
    );
  });

  it("should append mood query string when provided", async () => {
    mockFetchOk({ rooms: [] });

    await getRooms("calm");

    const [url] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toContain("?mood=calm");
  });

  it("should not append query string when mood is not provided", async () => {
    mockFetchOk({ rooms: [] });

    await getRooms();

    const [url] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).not.toContain("?mood");
  });
});

// ─── getRoom ──────────────────────────────────────────────────────────────────

describe("getRoom", () => {
  it("should GET /api/rooms/:id", async () => {
    mockFetchOk({ room: { id: "room-1" } });

    await getRoom("room-1");

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/rooms/room-1"),
      expect.any(Object)
    );
  });
});

// ─── createRoom ───────────────────────────────────────────────────────────────

describe("createRoom", () => {
  it("should POST to /api/rooms", async () => {
    mockFetchOk({ room: { id: "room-new" } });

    await createRoom({ name: "New Room", type: "lofi_chill", moodTag: "calm" });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/rooms"),
      expect.objectContaining({ method: "POST" })
    );
  });
});

// ─── joinRoom ─────────────────────────────────────────────────────────────────

describe("joinRoom", () => {
  it("should POST to /api/rooms/:id/join", async () => {
    mockFetchOk({ livekitToken: "jwt-token", room: {} });

    await joinRoom("room-1", { userId: "u-1", displayName: "Alice" });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/rooms/room-1/join"),
      expect.objectContaining({ method: "POST" })
    );
  });
});

// ─── getUserAnalytics ─────────────────────────────────────────────────────────

describe("getUserAnalytics", () => {
  it("should GET /api/analytics/user/:userId", async () => {
    mockFetchOk({ moodTrend: [], totalSessions: 0 });

    await getUserAnalytics("user-1");

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/analytics/user/user-1"),
      expect.any(Object)
    );
  });
});

// ─── getMe ────────────────────────────────────────────────────────────────────

describe("getMe", () => {
  it("should GET /api/users/me", async () => {
    mockFetchOk({ user: { id: "u-1" } });

    await getMe("my-token");

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/users/me"),
      expect.any(Object)
    );
  });

  it("should include Authorization header", async () => {
    mockFetchOk({ user: {} });

    await getMe("my-token");

    const [, options] = (global.fetch as jest.Mock).mock.calls[0];
    expect(options.headers["Authorization"]).toBe("Bearer my-token");
  });
});

// ─── submitOnboarding ────────────────────────────────────────────────────────

describe("submitOnboarding", () => {
  it("should POST to /api/users/onboarding", async () => {
    mockFetchOk({ success: true });

    await submitOnboarding({
      userId: "u-1",
      initialMood: "calm",
      energyLevel: 3,
    });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/users/onboarding"),
      expect.objectContaining({ method: "POST" })
    );
  });

  it("should throw when server returns error", async () => {
    mockFetchError(401, { error: "Unauthorized" });

    await expect(
      submitOnboarding({ userId: "u-1", initialMood: "calm", energyLevel: 3 })
    ).rejects.toThrow("Unauthorized");
  });
});
