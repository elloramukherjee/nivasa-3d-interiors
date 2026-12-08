import "server-only";

/**
 * Server-only environment access. Importing this from a client component fails the build,
 * so secrets can never be bundled into browser code. Values are read lazily and never logged.
 */

function required(name: string): string {
  const v = process.env[name];
  if (!v || v.startsWith("your_") || v.startsWith("replace_with")) {
    throw new ConfigError(name);
  }
  return v;
}

export class ConfigError extends Error {
  constructor(public readonly variable: string) {
    super(`Missing server configuration: ${variable}`);
    this.name = "ConfigError";
  }
}

export const env = {
  mongoUri: () => required("MONGODB_URI"),
  dbName: () => process.env.MONGODB_DB_NAME || "nivasa_db",
  dnsServers: () =>
    (process.env.MONGODB_DNS_SERVERS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  adminEmail: () => required("ADMIN_EMAIL").trim().toLowerCase(),
  /**
   * bcrypt hashes contain "$", which .env loaders expand as variables, so `npm run admin:setup`
   * stores the hash base64-encoded. A raw "$2…" hash is also accepted.
   */
  adminPasswordHash: () => {
    const v = required("ADMIN_PASSWORD_HASH").trim();
    return v.startsWith("$2") ? v : Buffer.from(v, "base64").toString("utf8");
  },
  sessionSecret: () => {
    const v = required("SESSION_SECRET");
    if (v.length < 32) throw new ConfigError("SESSION_SECRET (must be at least 32 characters)");
    return v;
  },
  isProd: () => process.env.NODE_ENV === "production",
};
