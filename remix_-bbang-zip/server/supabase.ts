import { createClient } from "@supabase/supabase-js";

// Server-side reads use the public anon key: bakeries are world-readable via RLS,
// so the server never needs the secret key at runtime.
const url = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
if (!url || !anonKey) {
  throw new Error("VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY must be set");
}

export const db = createClient(url, anonKey, { auth: { persistSession: false } });
