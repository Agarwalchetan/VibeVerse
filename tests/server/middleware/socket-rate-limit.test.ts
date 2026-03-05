import { rateLimit } from "../../../apps/server/src/middleware/socket-rate-limit";

describe("socket rateLimit", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("should return true for first request within limit", () => {
    const result = rateLimit("socket-1", "room:message", 5, 5000);
    expect(result).toBe(true);
  });

  it("should return true for requests up to the max limit", () => {
    const socketId = "socket-limit-test";
    const event = "room:message";
    for (let i = 0; i < 5; i++) {
      expect(rateLimit(socketId, event, 5, 5000)).toBe(true);
    }
  });

  it("should return false when limit is exceeded", () => {
    const socketId = "socket-exceeded";
    const event = "room:message-exceeded";
    for (let i = 0; i < 5; i++) {
      rateLimit(socketId, event, 5, 5000);
    }
    // 6th request should fail
    expect(rateLimit(socketId, event, 5, 5000)).toBe(false);
  });

  it("should treat different socket IDs independently", () => {
    const event = "room:message-indep";
    // max out socket-A
    for (let i = 0; i < 5; i++) {
      rateLimit("socket-A-indep", event, 5, 5000);
    }
    // socket-B should still be allowed
    expect(rateLimit("socket-B-indep", event, 5, 5000)).toBe(true);
  });

  it("should treat different events on the same socket independently", () => {
    const socketId = "socket-events";
    for (let i = 0; i < 5; i++) {
      rateLimit(socketId, "event-X", 5, 5000);
    }
    // Different event should still be allowed
    expect(rateLimit(socketId, "event-Y", 5, 5000)).toBe(true);
  });

  it("should reset after the time window passes", () => {
    const socketId = "socket-reset";
    const event = "room:message-reset";
    for (let i = 0; i < 5; i++) {
      rateLimit(socketId, event, 5, 1000);
    }
    // Over limit
    expect(rateLimit(socketId, event, 5, 1000)).toBe(false);

    // Advance time past the window
    jest.advanceTimersByTime(1500);

    // Should be allowed again
    expect(rateLimit(socketId, event, 5, 1000)).toBe(true);
  });

  it("should allow max:1 to permit exactly one request", () => {
    const socketId = "socket-max1";
    const event = "room:raise-hand";
    expect(rateLimit(socketId, event, 1, 5000)).toBe(true);
    expect(rateLimit(socketId, event, 1, 5000)).toBe(false);
  });
});
