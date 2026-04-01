/**
 * tests/web/auth/nextauth.test.ts
 *
 * Unit tests for the NextAuth configuration (authOptions).
 * All external dependencies (next-auth, @auth/prisma-adapter, prisma) are mocked
 * so no real database or network calls are made.
 */

// ── Mock next-auth and its providers ──────────────────────────────────────────
jest.mock("next-auth", () => {
  const handler = jest.fn();
  return { __esModule: true, default: jest.fn(() => handler) };
});

jest.mock("next-auth/providers/google", () => ({
  __esModule: true,
  default: jest.fn((opts: Record<string, unknown>) => ({
    id: "google",
    name: "Google",
    ...opts,
  })),
}));

jest.mock("next-auth/providers/discord", () => ({
  __esModule: true,
  default: jest.fn((opts: Record<string, unknown>) => ({
    id: "discord",
    name: "Discord",
    ...opts,
  })),
}));

jest.mock("@auth/prisma-adapter", () => ({
  PrismaAdapter: jest.fn(() => ({ name: "prisma-adapter" })),
}));

// ── Mock Prisma client ─────────────────────────────────────────────────────────
const mockPrismaProfile = {
  findUnique: jest.fn(),
  create: jest.fn(),
};

jest.mock("@/lib/prisma", () => ({
  prisma: {
    profile: mockPrismaProfile,
  },
}));

// ── Import after mocks ─────────────────────────────────────────────────────────
import { authOptions } from "@/lib/auth";

// ── Helpers ───────────────────────────────────────────────────────────────────
/** Pull a typed callback out of authOptions.callbacks */
function getCallback<K extends keyof NonNullable<typeof authOptions.callbacks>>(
  key: K
): NonNullable<NonNullable<typeof authOptions.callbacks>[K]> {
  const cb = authOptions.callbacks?.[key];
  if (!cb) throw new Error(`Callback "${key}" not found in authOptions`);
  return cb as NonNullable<NonNullable<typeof authOptions.callbacks>[K]>;
}

// ══════════════════════════════════════════════════════════════════════════════
describe("authOptions", () => {
  // ── Basic config ────────────────────────────────────────────────────────────
  describe("configuration", () => {
    it("uses JWT session strategy", () => {
      expect(authOptions.session?.strategy).toBe("jwt");
    });

    it("configures Google provider (Discord is conditional)", () => {
      const providers = authOptions.providers;
      // At minimum, Google should always be present
      expect(providers.length).toBeGreaterThanOrEqual(1);
      const ids = providers.map((p: any) => p.id);
      expect(ids).toContain("google");
      // Discord is only present if ENABLE_DISCORD_AUTH=true
      // In test environment, it's typically disabled
    });

    it("sets custom sign-in page to /auth/signin", () => {
      expect(authOptions.pages?.signIn).toBe("/auth/signin");
    });

    it("sets custom error page to /auth/error", () => {
      expect(authOptions.pages?.error).toBe("/auth/error");
    });

    it("reads NEXTAUTH_SECRET from env", () => {
      // authOptions is evaluated at import time; the secret reference is the env var
      // We just confirm the property exists (value depends on runtime env)
      expect("secret" in authOptions).toBe(true);
    });
  });

  // ── jwt callback ─────────────────────────────────────────────────────────────
  describe("callbacks.jwt", () => {
    const jwtCallback = getCallback("jwt");

    it("attaches userId to token when user is present on initial sign-in", async () => {
      const token = { sub: "tok_sub" };
      const user = { id: "user-123", name: "Alice", email: "alice@example.com" };
      const result = await (jwtCallback as Function)({ token, user });
      expect(result.userId).toBe("user-123");
    });

    it("leaves token unchanged when user is absent (subsequent calls)", async () => {
      const token = { sub: "tok_sub", userId: "user-123" };
      const result = await (jwtCallback as Function)({ token });
      expect(result.userId).toBe("user-123");
      expect(result.sub).toBe("tok_sub");
    });

    it("returns the token object in both cases", async () => {
      const token = { sub: "x" };
      const result = await (jwtCallback as Function)({ token });
      expect(result).toMatchObject({ sub: "x" });
    });
  });

  // ── session callback ──────────────────────────────────────────────────────────
  describe("callbacks.session", () => {
    const sessionCallback = getCallback("session");

    it("injects token.userId into session.user.id", async () => {
      const session: any = { user: { name: "Alice", email: "alice@example.com" } };
      const token = { userId: "user-123" };
      const result = await (sessionCallback as Function)({ session, token });
      expect(result.user.id).toBe("user-123");
    });

    it("returns session unchanged when token.userId is missing", async () => {
      const session: any = { user: { name: "Bob", email: "bob@example.com" } };
      const token = {};
      const result = await (sessionCallback as Function)({ session, token });
      expect(result.user.id).toBeUndefined();
    });

    it("returns session unchanged when session.user is absent", async () => {
      const session: any = {};
      const token = { userId: "user-456" };
      const result = await (sessionCallback as Function)({ session, token });
      // session.user is absent — should not throw, and session returned as-is
      expect(result).toEqual({});
    });
  });

  // ── signIn callback ───────────────────────────────────────────────────────────
  describe("callbacks.signIn", () => {
    const signInCallback = getCallback("signIn");

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it("returns true when user.id is absent (unauthenticated-style call)", async () => {
      const result = await (signInCallback as Function)({ user: {} });
      expect(result).toBe(true);
      expect(mockPrismaProfile.findUnique).not.toHaveBeenCalled();
    });

    it("creates a profile when none exists for the user", async () => {
      mockPrismaProfile.findUnique.mockResolvedValue(null);
      mockPrismaProfile.create.mockResolvedValue({ userId: "user-abc", username: "alice_abc" });

      const result = await (signInCallback as Function)({
        user: { id: "user-abc", name: "Alice Smith" },
      });

      expect(result).toBe(true);
      expect(mockPrismaProfile.findUnique).toHaveBeenCalledWith({
        where: { userId: "user-abc" },
      });
      expect(mockPrismaProfile.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: "user-abc",
            username: expect.stringContaining("alice_smith"),
          }),
        })
      );
    });

    it("does not create a profile when one already exists", async () => {
      mockPrismaProfile.findUnique.mockResolvedValue({
        userId: "user-abc",
        username: "existing_user",
      });

      const result = await (signInCallback as Function)({
        user: { id: "user-abc", name: "Alice" },
      });

      expect(result).toBe(true);
      expect(mockPrismaProfile.create).not.toHaveBeenCalled();
    });

    it("returns true even when profile creation throws (non-blocking)", async () => {
      mockPrismaProfile.findUnique.mockResolvedValue(null);
      mockPrismaProfile.create.mockRejectedValue(new Error("DB error"));

      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      const result = await (signInCallback as Function)({
        user: { id: "user-xyz", name: "Bob" },
      });

      expect(result).toBe(true);
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining("[NextAuth]"),
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });

    it("builds a safe username from the user's OAuth name", async () => {
      mockPrismaProfile.findUnique.mockResolvedValue(null);
      mockPrismaProfile.create.mockResolvedValue({});

      await (signInCallback as Function)({
        user: { id: "abcd1234", name: "John Doe!!" },
      });

      const createCall = mockPrismaProfile.create.mock.calls[0][0];
      const { username } = createCall.data as { username: string };
      // Should only contain lowercase letters, digits and underscores
      expect(username).toMatch(/^[a-z0-9_]+$/);
    });

    it("falls back to user_<id-prefix> when user.name is absent", async () => {
      mockPrismaProfile.findUnique.mockResolvedValue(null);
      mockPrismaProfile.create.mockResolvedValue({});

      await (signInCallback as Function)({
        user: { id: "abcdef123456", name: undefined },
      });

      const createCall = mockPrismaProfile.create.mock.calls[0][0];
      const { username } = createCall.data as { username: string };
      expect(username).toMatch(/^user_/);
    });
  });
});
