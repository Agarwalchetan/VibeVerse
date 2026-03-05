import jwt from "jsonwebtoken";
import { requireAuth, optionalAuth } from "../../../apps/server/src/middleware/auth";
import type { AuthRequest } from "../../../apps/server/src/middleware/auth";
import type { Response, NextFunction } from "express";

const SECRET = "test-secret";

function makeToken(payload: object): string {
  return jwt.sign(payload, SECRET, { expiresIn: "1h" });
}

function makeReq(authHeader?: string): AuthRequest {
  return {
    headers: authHeader ? { authorization: authHeader } : {},
  } as AuthRequest;
}

const mockRes = {} as Response;

describe("requireAuth", () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    process.env = { ...OLD_ENV, NEXTAUTH_SECRET: SECRET };
  });

  afterEach(() => {
    process.env = OLD_ENV;
  });

  it("should call next() and attach userId when token has sub", () => {
    const token = makeToken({ sub: "user-123" });
    const req = makeReq(`Bearer ${token}`);
    const next = jest.fn() as NextFunction;

    requireAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.userId).toBe("user-123");
  });

  it("should call next() and attach userId when token has userId field", () => {
    const token = makeToken({ userId: "user-456" });
    const req = makeReq(`Bearer ${token}`);
    const next = jest.fn() as NextFunction;

    requireAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.userId).toBe("user-456");
  });

  it("should prefer userId over sub when both exist", () => {
    const token = makeToken({ sub: "sub-id", userId: "userId-id" });
    const req = makeReq(`Bearer ${token}`);
    const next = jest.fn() as NextFunction;

    requireAuth(req, mockRes, next);

    expect(req.userId).toBe("userId-id");
  });

  it("should call next with 401 AppError when no Authorization header", () => {
    const req = makeReq();
    const next = jest.fn() as NextFunction;

    requireAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 401 })
    );
  });

  it("should call next with 401 AppError when token is malformed", () => {
    const req = makeReq("Bearer not.a.valid.token");
    const next = jest.fn() as NextFunction;

    requireAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 401 })
    );
  });

  it("should call next with 401 AppError when token is expired", () => {
    const token = jwt.sign({ sub: "user-1" }, SECRET, { expiresIn: "-1s" });
    const req = makeReq(`Bearer ${token}`);
    const next = jest.fn() as NextFunction;

    requireAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 401 })
    );
  });

  it("should call next with 401 when token signed with different secret", () => {
    const token = jwt.sign({ sub: "user-1" }, "wrong-secret");
    const req = makeReq(`Bearer ${token}`);
    const next = jest.fn() as NextFunction;

    requireAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 401 })
    );
  });

  it("should call next with 500 when NEXTAUTH_SECRET is missing", () => {
    delete process.env.NEXTAUTH_SECRET;
    const token = makeToken({ sub: "user-1" });
    const req = makeReq(`Bearer ${token}`);
    const next = jest.fn() as NextFunction;

    requireAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 500 })
    );
  });
});

describe("optionalAuth", () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    process.env = { ...OLD_ENV, NEXTAUTH_SECRET: SECRET };
  });

  afterEach(() => {
    process.env = OLD_ENV;
  });

  it("should call next() and attach userId when valid token provided", () => {
    const token = makeToken({ sub: "user-789" });
    const req = makeReq(`Bearer ${token}`);
    const next = jest.fn() as NextFunction;

    optionalAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.userId).toBe("user-789");
  });

  it("should call next() without error when no Authorization header", () => {
    const req = makeReq();
    const next = jest.fn() as NextFunction;

    optionalAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.userId).toBeUndefined();
  });

  it("should call next() without error when token is invalid", () => {
    const req = makeReq("Bearer invalid-token");
    const next = jest.fn() as NextFunction;

    optionalAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith();
    // userId should not be set
    expect(req.userId).toBeUndefined();
  });

  it("should call next() without error when NEXTAUTH_SECRET is missing", () => {
    delete process.env.NEXTAUTH_SECRET;
    const req = makeReq("Bearer some-token");
    const next = jest.fn() as NextFunction;

    optionalAuth(req, mockRes, next);

    expect(next).toHaveBeenCalledWith();
  });
});
