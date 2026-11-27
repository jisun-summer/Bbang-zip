import type { RequestHandler } from "express";

/**
 * Minimal fixed-window, per-IP rate limiter (in memory).
 * Protects the Gemini free-tier quota from being drained by a single visitor.
 * Single-instance only; swap for a shared store if the app ever scales out.
 */
export function rateLimit({ windowMs, max }: { windowMs: number; max: number }): RequestHandler {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip ?? "unknown";
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      if (hits.size > 10_000) {
        for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      }
      return next();
    }

    if (entry.count >= max) {
      res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
      return res.status(429).json({ error: "요청이 너무 많아요. 잠시 후 다시 시도해 주세요." });
    }
    entry.count++;
    next();
  };
}
