import "dotenv/config";
import express from "express";
import compression from "compression";
import path from "path";
import { bakeriesRouter } from "./bakeries";
import { aiRouter } from "./ai";
import { startTrendSnapshots, trendsRouter } from "./trends";

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

async function start() {
  const app = express();
  app.set("trust proxy", 1); // correct client IPs behind a hosting proxy (rate limiting)
  app.use(compression());
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/bakeries", bakeriesRouter);
  app.use("/api/ai", aiRouter);
  app.use("/api/trends", trendsRouter);
  app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

  if (isProd) {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
  } else {
    const { createServer } = await import("vite");
    const vite = await createServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bbang Zip server running on http://localhost:${PORT}`);
    startTrendSnapshots();
  });
}

start();
