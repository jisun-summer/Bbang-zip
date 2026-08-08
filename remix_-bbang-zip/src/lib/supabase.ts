import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://inijpuakfzuyaylnhhnf.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImluaWpwdWFrZnp1eWF5bG5oaG5mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4NjgxNDcsImV4cCI6MjEwMDQ0NDE0N30.f50FxV7FjZi4uF_lrnm5vBeIkqHDlJz5L5_JWCJWZGA";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
