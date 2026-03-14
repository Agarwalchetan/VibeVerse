import { ZodError, ZodIssueCode } from "zod";
import { AppError, errorHandler } from "../../../apps/server/src/middleware/error-handler";
import type { Request, Response, NextFunction } from "express";

// Helper to create mock Express req/res/next
function createMocks() {
  const req = {} as Request;
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  } as unknown as Response;
  const next = jest.fn() as NextFunction;
  return { req, res, next };
}

describe("AppError", () => {
  it("should be an instance of Error", () => {
    const err = new AppError("Something went wrong", 400);
    expect(err).toBeInstanceOf(Error);
  });

  it("should have the correct message", () => {
    const err = new AppError("Not found", 404);
    expect(err.message).toBe("Not found");
  });

  it("should have the correct statusCode", () => {
    const err = new AppError("Unauthorized", 401);
    expect(err.statusCode).toBe(401);
  });

  it("should set isOperational to true", () => {
    const err = new AppError("Bad request", 400);
    expect(err.isOperational).toBe(true);
  });

  it("should set statusCode to 500 when passed explicitly", () => {
    const err = new AppError("Internal error", 500);
    expect(err.statusCode).toBe(500);
  });
});

describe("errorHandler middleware", () => {
  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should return statusCode and message for AppError", () => {
    const { req, res } = createMocks();
    const err = new AppError("Not found", 404);
    errorHandler(err, req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "Not found" });
  });

  it("should return 400 for AppError with 400 status", () => {
    const { req, res } = createMocks();
    const err = new AppError("Bad request", 400);
    errorHandler(err, req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Bad request" });
  });

  it("should return 500 for generic (non-operational) errors", () => {
    const { req, res } = createMocks();
    const err = new Error("Unknown crash");
    errorHandler(err as AppError, req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });

  it("should return 401 for unauthorized AppError", () => {
    const { req, res } = createMocks();
    const err = new AppError("Unauthorized", 401);
    errorHandler(err, req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it("should return 400 and validation error details for ZodError", () => {
    const { req, res } = createMocks();
    const zodErr = new ZodError([
      {
        code: ZodIssueCode.invalid_type,
        expected: "string",
        received: "number",
        path: ["username"],
        message: "Expected string, received number",
      },
    ]);
    errorHandler(zodErr, req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Validation error",
      details: zodErr.errors,
    });
  });
});