/**
 * npm run db:check — verifies the MongoDB Atlas connection configured in .env.local.
 *
 * Safe by design: it NEVER prints the connection string, username or password. It reports
 * only whether the variables are set, whether the database answers a ping, and the database
 * name. Any error text is scrubbed of mongodb:// URIs and credentials before printing.
 * It writes nothing to the database.
 */
import dns from "node:dns";
import nextEnv from "@next/env";
import mongoose from "mongoose";

nextEnv.loadEnvConfig(process.cwd());

const uri = process.env.MONGODB_URI ?? "";
const dbName = process.env.MONGODB_DB_NAME || "nivasa_db";

// Optional: some machines hand Node a DNS server that refuses SRV lookups (querySrv ECONNREFUSED).
const dnsServers = (process.env.MONGODB_DNS_SERVERS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
if (dnsServers.length) dns.setServers(dnsServers);

const scrub = (text) =>
  String(text)
    .replace(/mongodb(\+srv)?:\/\/[^\s"'`]+/gi, "mongodb://[redacted]")
    .replace(/\/\/[^/\s:@]+:[^@\s]+@/g, "//[redacted]@");

function fail(message, hint) {
  console.error(`✖ ${message}`);
  if (hint) console.error(`  → ${hint}`);
  process.exit(1);
}

if (!uri || uri.includes("your_mongodb_atlas_connection_string")) {
  fail("MONGODB_URI is not set in .env.local.", "Paste your Atlas connection string into .env.local (not into chat), then re-run.");
}
if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
  fail("MONGODB_URI does not look like a MongoDB connection string.", "It should start with mongodb+srv://");
}
if (/<db_password>|<password>/i.test(uri)) {
  fail("MONGODB_URI still contains the <db_password> placeholder.", "Replace it with the database user's password in .env.local.");
}

console.log("• MONGODB_URI is set (value hidden)");
console.log(`• Database name: ${dbName}`);
if (dnsServers.length) console.log(`• DNS servers for lookup: ${dnsServers.join(", ")}`);
console.log("• Connecting…");

try {
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10_000 });
  const ping = await mongoose.connection.db.admin().command({ ping: 1 });
  if (ping?.ok !== 1) throw new Error("Ping did not return ok");
  console.log(`✔ Connected. Database "${mongoose.connection.db.databaseName}" answered a ping.`);
  await mongoose.disconnect();
  process.exit(0);
} catch (err) {
  const msg = scrub(err?.message ?? err);
  let hint;
  if (/querySrv/i.test(msg)) {
    hint = "DNS refused the Atlas SRV lookup. Set MONGODB_DNS_SERVERS in .env.local to the DNS servers your OS uses (see .env.example).";
  } else if (/bad auth|authentication failed/i.test(msg)) {
    hint = "Username or password is wrong. Check the database user in Atlas → Database Access (special characters in the password must be URL-encoded).";
  } else if (/whitelist|IP|ServerSelection|ECONNREFUSED|ETIMEDOUT/i.test(msg)) {
    hint = "Atlas could not be reached. Check Atlas → Network Access includes your current IP, and that the cluster has finished deploying.";
  }
  await mongoose.disconnect().catch(() => {});
  fail(`Connection failed: ${msg}`, hint);
}
