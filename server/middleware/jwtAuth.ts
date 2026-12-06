import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ADMIN_COOKIE_NAME, type AdminSessionPayload } from "../../src/lib/admin/session";

export interface AuthenticatedRequest extends Request {
  adminUser?: AdminSessionPayload;
}

/**
 * Express JWT security middleware: verifies HS256 JWT from httpOnly cookie
 * or Authorization Bearer header, and enforces `role === "admin"`.
 */
export function jwtAdminMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    res.status(503).json({ error: "Auth not configured" });
    return;
  }

  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : undefined;
  const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME] as string | undefined;
  const token = bearerToken || cookieToken;

  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    }) as Partial<AdminSessionPayload>;

    if (decoded.role !== "admin" || typeof decoded.email !== "string") {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    req.adminUser = decoded as AdminSessionPayload;
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
}
