import express from "express";
import compression from "compression";
import { bakeriesRouter } from "./bakeries.js";
import { aiRouter } from "./ai.js";
import { takeSnapshotIfMissing, trendsRouter } from "./trends.js";

/**
 * API-only Express app. Used by:
 *  - api/index.ts   → Vercel Function (production)
 *  - server/index.ts → local dev server (adds Vite + static serving)
 */
export function createApp() {
  const app = express();
  app.set("trust proxy", 1); // real client IPs behind Vercel's proxy (rate limiting)
  app.use(compression());
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/bakeries", bakeriesRouter);
  app.use("/api/ai", aiRouter);
  app.use("/api/trends", trendsRouter);

  // Daily trend snapshot, called by Vercel Cron (vercel.json). When CRON_SECRET is set,
  // Vercel sends it as a Bearer token; reject anyone else.
  app.get("/api/cron/trends", async (req, res) => {
    const secret = process.env.CRON_SECRET;
    if (secret && req.headers.authorization !== `Bearer ${secret}`) {
      return res.status(401).json({ error: "unauthorized" });
    }
    try {
      await takeSnapshotIfMissing();
      res.json({ ok: true });
    } catch (err) {
      console.error("cron trends failed:", err);
      // Caller is authenticated (Vercel Cron / owner), so the reason is safe to return
      res.status(500).json({ error: "snapshot failed", reason: (err as Error)?.message ?? String(err) });
    }
  });

  app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));
  return app;
}
