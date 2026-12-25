import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const sha256 = (s) => createHash("sha256").update(s).digest("hex");

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, 64);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function checkPassword(password, stored) {
  const [salt, key] = stored.split(":");
  if (!key) return false;
  const actual = await scryptAsync(password, Buffer.from(salt, "hex"), 64);
  return timingSafeEqual(actual, Buffer.from(key, "hex"));
}

export function createSession(db, userId) {
  const token = randomBytes(32).toString("hex");
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(sha256(token), userId, Date.now() + SESSION_MS);
  return token;
}

export const requireUser = (db) => (req, res, next) => {
  const token = req.get("authorization")?.replace(/^Bearer /, "") ?? "";
  const user = db.prepare(
    `SELECT u.id, u.username FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`
  ).get(sha256(token), Date.now());
  if (!user) return res.status(401).json({ error: "Silakan masuk lagi." });
  req.user = user;
  req.tokenHash = sha256(token);
  next();
};

// Pembatas sederhana per IP (di memori, cukup untuk satu instance).
export function rateLimit({ max, windowMs }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    if (hits.size > 10000) hits.clear();
    let h = hits.get(req.ip);
    if (!h || h.reset < now) hits.set(req.ip, (h = { count: 0, reset: now + windowMs }));
    if (++h.count > max) return res.status(429).json({ error: "Terlalu banyak percobaan. Coba lagi nanti." });
    next();
  };
}
