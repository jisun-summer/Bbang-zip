/**
 * Normalize environment variables once at startup. Values pasted into a hosting dashboard
 * often carry a trailing newline/space or surrounding quotes, which silently breaks API keys
 * (e.g. Naver returns 401). Import this first, before anything reads process.env.
 */
for (const [key, value] of Object.entries(process.env)) {
  if (typeof value !== "string") continue;
  const cleaned = value.trim().replace(/^(["'])(.*)\1$/s, "$2").trim();
  if (cleaned !== value) process.env[key] = cleaned;
}
