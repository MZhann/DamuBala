// api/src/middleware/pinRateLimit.ts
import { Request, Response, NextFunction } from "express";

const WINDOW_MS = 5 * 60 * 1000;
const MAX_FAILURES = 10;

const failures = new Map<string, { count: number; resetAt: number }>();

/**
 * Limits wrong PIN attempts per child. Counts only failed attempts (401),
 * so a child who types the PIN correctly is never blocked.
 */
export function pinRateLimit(req: Request, res: Response, next: NextFunction): void {
  const key = String(req.params.id);
  const now = Date.now();
  const entry = failures.get(key);

  if (entry && entry.resetAt <= now) failures.delete(key);
  else if (entry && entry.count >= MAX_FAILURES) {
    res.status(429).json({ error: "Too many attempts. Try again later." });
    return;
  }

  res.on("finish", () => {
    if (res.statusCode === 401) {
      const current = failures.get(key) ?? { count: 0, resetAt: Date.now() + WINDOW_MS };
      current.count += 1;
      failures.set(key, current);
    } else if (res.statusCode === 200) {
      failures.delete(key);
    }
  });

  next();
}
