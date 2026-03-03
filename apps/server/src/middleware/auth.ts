import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "./error-handler";

export interface AuthRequest extends Request {
  userId?: string;
}

/**
 * Verifies the NextAuth JWT in the Authorization header.
 * NextAuth signs JWTs with NEXTAUTH_SECRET, so we verify with the same secret.
 *
 * Usage: router.get("/protected", requireAuth, handler)
 */
export function requireAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return next(new AppError("No auth token provided", 401));
  }

  const token = authHeader.slice(7);
  const secret = process.env.NEXTAUTH_SECRET;

  if (!secret) {
    return next(new AppError("Server misconfiguration: missing NEXTAUTH_SECRET", 500));
  }

  try {
    const decoded = jwt.verify(token, secret) as { sub?: string; userId?: string };
    // NextAuth stores the user id in `sub` (standard JWT) or our custom `userId`
    req.userId = decoded.userId ?? decoded.sub;

    if (!req.userId) {
      return next(new AppError("Invalid token payload", 401));
    }

    next();
  } catch {
    next(new AppError("Invalid or expired auth token", 401));
  }
}

/**
 * Optional auth — attaches userId if token is present but doesn't reject anonymous requests.
 */
export function optionalAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.slice(7);
  const secret = process.env.NEXTAUTH_SECRET;

  if (!secret) return next();

  try {
    const decoded = jwt.verify(token, secret) as { sub?: string; userId?: string };
    req.userId = decoded.userId ?? decoded.sub;
  } catch {
    // silently ignore invalid token for optional auth
  }

  next();
}
