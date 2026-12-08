import "server-only";

/**
 * Server error logging that is safe for shared logs: prints the error name and message with
 * connection strings and inline credentials scrubbed. Never pass request bodies here.
 */
export function scrub(text: string): string {
  return text
    .replace(/mongodb(\+srv)?:\/\/[^\s"'`]+/gi, "mongodb://[redacted]")
    .replace(/\/\/[^/\s:@]+:[^@\s]+@/g, "//[redacted]@");
}

export function logError(scope: string, err: unknown) {
  const e = err as { name?: string; message?: string; code?: unknown } | undefined;
  const msg = scrub(String(e?.message ?? err)).slice(0, 300);
  console.error(`[${scope}] ${e?.name ?? "Error"}${e?.code ? ` (${String(e.code)})` : ""}: ${msg}`);
}
