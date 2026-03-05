/**
 * Socket handler tests.
 * We test the handler functions by constructing mock io/socket objects
 * and manually triggering the registered event listeners.
 */

import { registerSocketHandlers } from "../../../apps/server/src/socket/handlers";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

jest.mock("../../../apps/server/src/services/ai.service", () => ({
  moderateMessage: jest.fn(),
  generateSilenceBreaker: jest.fn(),
}));

jest.mock("../../../apps/server/src/middleware/socket-rate-limit", () => ({
  rateLimit: jest.fn().mockReturnValue(true), // allow by default
}));

import { moderateMessage, generateSilenceBreaker } from "../../../apps/server/src/services/ai.service";
import { rateLimit } from "../../../apps/server/src/middleware/socket-rate-limit";

const mockModerateMessage = moderateMessage as jest.Mock;
const mockGenerateSilenceBreaker = generateSilenceBreaker as jest.Mock;
const mockRateLimit = rateLimit as jest.Mock;

// ─── MOCK SOCKET / IO ────────────────────────────────────────────────────────

function makeSocket(overrides: Record<string, unknown> = {}) {
  const listeners: Record<string, ((...args: unknown[]) => void)[]> = {};

  const socket = {
    id: "socket-test-id",
    data: {} as Record<string, unknown>,
    listeners,
    join: jest.fn(),
    leave: jest.fn(),
    emit: jest.fn(),
    to: jest.fn().mockReturnThis(),
    on(event: string, handler: (...args: unknown[]) => void) {
      if (!listeners[event]) listeners[event] = [];
      listeners[event].push(handler);
    },
    trigger(event: string, ...args: unknown[]) {
      (listeners[event] || []).forEach((h) => h(...args));
    },
    ...overrides,
  };

  return socket;
}

function makeIo(socket: ReturnType<typeof makeSocket>) {
  const ioEmit = jest.fn();
  const io = {
    on(event: string, handler: (s: typeof socket) => void) {
      if (event === "connection") handler(socket as unknown as typeof socket);
    },
    to: jest.fn().mockReturnValue({ emit: ioEmit }),
    in: jest.fn().mockReturnValue({ fetchSockets: jest.fn().mockResolvedValue([{}, {}]) }),
    _ioEmit: ioEmit,
  };
  return io;
}

// ─── TESTS ────────────────────────────────────────────────────────────────────

describe("socket handlers — room:join", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should join the socket to the room", () => {
    const socket = makeSocket();
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:join", "room-1", "Alice");

    expect(socket.join).toHaveBeenCalledWith("room-1");
  });

  it("should store roomId and displayName in socket.data", () => {
    const socket = makeSocket();
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:join", "room-42", "Bob");

    expect(socket.data.roomId).toBe("room-42");
    expect(socket.data.displayName).toBe("Bob");
  });

  it("should broadcast participant-joined to the room", () => {
    const socket = makeSocket();
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:join", "room-1", "Alice");

    expect(socket.to).toHaveBeenCalledWith("room-1");
    expect((socket.to("room-1") as unknown as { emit: jest.Mock }).emit).toHaveBeenCalledWith(
      "room:participant-joined",
      expect.objectContaining({ displayName: "Alice" })
    );
  });
});

describe("socket handlers — room:leave", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should remove socket from the room", () => {
    const socket = makeSocket();
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:leave", "room-1");

    expect(socket.leave).toHaveBeenCalledWith("room-1");
  });

  it("should emit participant-left to the room", () => {
    const socket = makeSocket();
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:leave", "room-1");

    expect(socket.to).toHaveBeenCalledWith("room-1");
  });
});

describe("socket handlers — room:message", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRateLimit.mockReturnValue(true);
    mockModerateMessage.mockResolvedValue({ riskScore: 0.05, action: "allow" });
  });

  it("should broadcast message to room when allowed", async () => {
    const socket = makeSocket();
    socket.data.roomId = "room-1";
    socket.data.displayName = "Alice";
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:message", "Hello everyone!");

    // Give async ops a tick to complete
    await new Promise((r) => setTimeout(r, 10));

    expect(io._ioEmit).toHaveBeenCalledWith(
      "room:message",
      expect.objectContaining({ content: "Hello everyone!" })
    );
  });

  it("should emit moderation:warning and not broadcast when rate limited", () => {
    mockRateLimit.mockReturnValue(false);
    const socket = makeSocket();
    socket.data.roomId = "room-1";
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:message", "Spam!");

    expect(socket.emit).toHaveBeenCalledWith(
      "moderation:warning",
      expect.stringContaining("too fast")
    );
    expect(mockModerateMessage).not.toHaveBeenCalled();
  });

  it("should not broadcast when no roomId on socket", async () => {
    const socket = makeSocket();
    // roomId is NOT set
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:message", "Hello!");
    await new Promise((r) => setTimeout(r, 10));

    expect(mockModerateMessage).not.toHaveBeenCalled();
  });

  it("should emit warning and return when action is remove", async () => {
    mockModerateMessage.mockResolvedValue({ riskScore: 0.8, action: "remove", reason: "Hate speech" });

    const socket = makeSocket();
    socket.data.roomId = "room-1";
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:message", "hateful content");
    await new Promise((r) => setTimeout(r, 10));

    expect(socket.emit).toHaveBeenCalledWith(
      "moderation:warning",
      expect.stringContaining("removed")
    );
    expect(io._ioEmit).not.toHaveBeenCalledWith("room:message", expect.anything());
  });

  it("should mute socket when action is mute", async () => {
    mockModerateMessage.mockResolvedValue({ riskScore: 0.5, action: "mute" });

    const socket = makeSocket();
    socket.data.roomId = "room-1";
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:message", "borderline message");
    await new Promise((r) => setTimeout(r, 10));

    expect(socket.data.mutedUntil).toBeGreaterThan(Date.now() - 1000);
  });

  it("should emit warning but still broadcast when action is warn", async () => {
    mockModerateMessage.mockResolvedValue({ riskScore: 0.3, action: "warn", reason: "Aggressive" });

    const socket = makeSocket();
    socket.data.roomId = "room-1";
    socket.data.displayName = "Alice";
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:message", "borderline message");
    await new Promise((r) => setTimeout(r, 10));

    expect(socket.emit).toHaveBeenCalledWith("moderation:warning", expect.any(String));
    expect(io._ioEmit).toHaveBeenCalledWith("room:message", expect.anything());
  });
});

describe("socket handlers — room:reaction", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRateLimit.mockReturnValue(true);
  });

  it("should broadcast reaction when allowed", () => {
    const socket = makeSocket();
    socket.data.roomId = "room-1";
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:reaction", "🔥");

    expect(io._ioEmit).toHaveBeenCalledWith("room:reaction", "🔥", socket.id);
  });

  it("should not broadcast reaction when rate limited", () => {
    mockRateLimit.mockReturnValue(false);
    const socket = makeSocket();
    socket.data.roomId = "room-1";
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("room:reaction", "🔥");

    expect(io._ioEmit).not.toHaveBeenCalled();
  });
});

describe("socket handlers — disconnect", () => {
  it("should emit participant-left when disconnecting from a room", () => {
    const socket = makeSocket();
    socket.data.roomId = "room-1";
    const io = makeIo(socket);
    registerSocketHandlers(io as never);

    socket.trigger("disconnect");

    expect(socket.to).toHaveBeenCalledWith("room-1");
  });
});
