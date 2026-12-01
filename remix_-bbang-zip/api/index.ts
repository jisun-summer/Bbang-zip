// Vercel Function: every /api/* request is rewritten here (see vercel.json).
import "dotenv/config";
import "../server/env.js";
import { createApp } from "../server/app.js";

export default createApp();
