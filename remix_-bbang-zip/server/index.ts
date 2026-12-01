// Local server: `npm run dev` (Vite middleware) or `npm start` after `npm run build`.
// On Vercel, api/index.ts serves the same API and Vercel serves the static build.
import "dotenv/config";
import "./env.js";
import express from "express";
import path from "path";
import { createApp } from "./app.js";
import { startTrendSnapshots } from "./trends.js";

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

async function start() {
  const app = createApp();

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
    startTrendSnapshots(); // Vercel uses a daily cron instead
  });
}

start();
