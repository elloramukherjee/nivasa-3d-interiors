import "server-only";
import dns from "node:dns";
import mongoose from "mongoose";
import { env } from "./env";
import { logError } from "./log";

/**
 * Cached Mongoose connection, reused across requests and hot reloads.
 * Never logs the connection string.
 */

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const g = globalThis as typeof globalThis & { __nivasaMongo?: Cache };
const cache: Cache = (g.__nivasaMongo ??= { conn: null, promise: null });

/**
 * Some machines hand Node a DNS server that refuses SRV lookups (querySrv ECONNREFUSED).
 * When MONGODB_DNS_SERVERS is set, resolve the `mongodb+srv://` seed list ourselves with a
 * dedicated resolver and pass the driver the equivalent standard `mongodb://` string —
 * exactly what the driver would derive (hosts from SRV, options from TXT, TLS on).
 * Changing the global DNS servers is not enough inside the Next.js server.
 */
async function resolveSrvUri(uri: string, servers: string[]): Promise<string> {
  if (!servers.length || !uri.startsWith("mongodb+srv://")) return uri;

  const rest = uri.slice("mongodb+srv://".length);
  const at = rest.lastIndexOf("@", rest.search(/[/?]/) === -1 ? rest.length : rest.search(/[/?]/));
  const userinfo = at >= 0 ? rest.slice(0, at + 1) : "";
  const afterUser = rest.slice(at + 1);
  const hostEnd = afterUser.search(/[/?]/);
  const host = hostEnd === -1 ? afterUser : afterUser.slice(0, hostEnd);
  const tail = hostEnd === -1 ? "" : afterUser.slice(hostEnd);
  const [pathPart, queryPart = ""] = tail.split("?");

  const resolver = new dns.promises.Resolver({ timeout: 5_000, tries: 2 });
  resolver.setServers(servers);
  const [srv, txt] = await Promise.all([
    resolver.resolveSrv(`_mongodb._tcp.${host}`),
    resolver.resolveTxt(host).catch(() => [] as string[][]),
  ]);
  if (!srv.length) throw new Error("SRV lookup returned no hosts");
  const domain = host.split(".").slice(1).join(".");
  if (srv.some((r) => !r.name.endsWith(domain))) throw new Error("SRV host outside the cluster domain");

  const params = new URLSearchParams(txt.map((t) => t.join("")).join("&"));
  new URLSearchParams(queryPart).forEach((v, k) => params.set(k, v));
  if (!params.has("tls") && !params.has("ssl")) params.set("tls", "true");

  const hosts = srv.map((r) => `${r.name}:${r.port}`).join(",");
  return `mongodb://${userinfo}${hosts}${pathPart || "/"}?${params.toString()}`;
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn && mongoose.connection.readyState === 1) return cache.conn;

  if (!cache.promise) {
    mongoose.set("strictQuery", true);
    cache.promise = resolveSrvUri(env.mongoUri(), env.dnsServers()).then((uri) =>
      mongoose.connect(uri, {
      dbName: env.dbName(),
        serverSelectionTimeoutMS: 10_000,
        maxPoolSize: 10,
        autoIndex: true,
      }),
    );
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null; // allow a retry on the next request
    throw err;
  }
  return cache.conn;
}

/** Health probe: true if the database answers a ping. Never throws. */
export async function pingDB(): Promise<boolean> {
  try {
    const m = await connectDB();
    const res = await m.connection.db?.admin().command({ ping: 1 });
    return res?.ok === 1;
  } catch (err) {
    logError("db/ping", err);
    return false;
  }
}
