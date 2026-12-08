/**
 * npm run admin:setup — sets the studio admin login in .env.local.
 *
 * Run it in your own terminal (it needs an interactive prompt). The password is typed with
 * hidden input, never passed as an argument (arguments end up in shell history), never printed,
 * and never stored: only its bcrypt hash is written, base64-encoded so the "$" characters in a
 * bcrypt hash survive .env variable expansion. A strong SESSION_SECRET is generated if missing.
 */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import readline from "node:readline";
import bcrypt from "bcryptjs";

const ENV_FILE = ".env.local";

if (!process.stdin.isTTY) {
  console.error("✖ admin:setup needs an interactive terminal (hidden password prompt).");
  console.error("  → Open a terminal in the project folder and run:  npm run admin:setup");
  process.exit(1);
}

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      // Mute echo of typed characters.
      rl._writeToOutput = (s) => {
        if (s.includes(question)) rl.output.write(s);
        else if (s === "\r\n" || s === "\n") rl.output.write(s);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
  });
}

function upsert(text, key, value) {
  const line = `${key}=${value}`;
  const re = new RegExp(`^${key}=.*$`, "m");
  return re.test(text) ? text.replace(re, line) : `${text.replace(/\s*$/, "")}\n${line}\n`;
}

const email = (await ask("Admin email: ")).trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("✖ That doesn't look like an email address. Nothing was changed.");
  process.exit(1);
}

const password = await ask("Admin password (min 12 characters, hidden): ", { hidden: true });
if (password.length < 12) {
  console.error("✖ Password must be at least 12 characters. Nothing was changed.");
  process.exit(1);
}
const confirm = await ask("Repeat password: ", { hidden: true });
if (confirm !== password) {
  console.error("✖ Passwords don't match. Nothing was changed.");
  process.exit(1);
}

console.log("• Hashing password (bcrypt, cost 12)…");
const hash = await bcrypt.hash(password, 12);

let text = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, "utf8") : "";
text = upsert(text, "ADMIN_EMAIL", email);
text = upsert(text, "ADMIN_PASSWORD_HASH", Buffer.from(hash, "utf8").toString("base64"));

const secret = /^SESSION_SECRET=(.*)$/m.exec(text)?.[1]?.trim() ?? "";
const secretIsPlaceholder = !secret || secret.startsWith("replace_with") || secret.length < 32;
if (secretIsPlaceholder) text = upsert(text, "SESSION_SECRET", randomBytes(48).toString("base64url"));

writeFileSync(ENV_FILE, text, { encoding: "utf8" });

console.log(`✔ Admin login saved to ${ENV_FILE} (email set, password stored only as a bcrypt hash).`);
if (secretIsPlaceholder) console.log("✔ Generated a new SESSION_SECRET.");
console.log("  Restart the server (npm run dev / npm start) for the change to take effect.");
