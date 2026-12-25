import express from "express";
import { existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import { checkPassword, createSession, hashPassword, rateLimit, requireUser } from "./auth.js";
import taskRoutes from "./tasks.js";

const DAY = 24 * 60 * 60 * 1000;

function seedDemo(db) {
  db.prepare("DELETE FROM users WHERE is_demo = 1 AND created_at < ?").run(Date.now() - DAY);
  const username = `demo-${randomBytes(4).toString("hex")}`;
  const { lastInsertRowid: id } = db
    .prepare("INSERT INTO users (username, password, is_demo, created_at) VALUES (?, '-', 1, ?)")
    .run(username, Date.now());
  const insert = db.prepare("INSERT INTO tasks (user_id, title, course, due, priority, done) VALUES (?, ?, ?, ?, ?, ?)");
  const date = (n) => new Date(Date.now() + n * DAY).toISOString().slice(0, 10);
  insert.run(id, "Laporan praktikum 4", "Basis Data", date(-2), "Tinggi", 0);
  insert.run(id, "Slide presentasi UAS", "Rekayasa Perangkat Lunak", date(2), "Tinggi", 0);
  insert.run(id, "Latihan soal bab 7", "Statistika", date(6), "Sedang", 0);
  insert.run(id, "Rangkuman jurnal", "Metodologi Penelitian", date(-1), "Rendah", 1);
  return { id: Number(id), username };
}

export function createApp({ db, logger, adminToken, staticDir = "dist" }) {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" });
    next();
  });
  app.use("/api", logger.requests, express.json({ limit: "10kb" }));

  const auth = requireUser(db);
  const limit = rateLimit({ max: 20, windowMs: 15 * 60 * 1000 });
  const session = (res, user, status = 200) =>
    res.status(status).json({ token: createSession(db, user.id), username: user.username });
  const credentials = (req) => {
    const { username, password } = req.body ?? {};
    const name = typeof username === "string" ? username.trim().toLowerCase() : "";
    const ok = /^[a-z0-9_.]{3,30}$/.test(name) && typeof password === "string" && password.length >= 8 && password.length <= 100;
    return ok ? { name, password } : null;
  };

  app.get("/api/health", (req, res) => {
    db.prepare("SELECT 1").get();
    res.json({ status: "ok" });
  });

  app.post("/api/register", limit, async (req, res) => {
    const c = credentials(req);
    if (!c || c.name.startsWith("demo-")) {
      return res.status(400).json({ error: "Username 3–30 karakter (huruf, angka, _ .), password minimal 8 karakter." });
    }
    const hash = await hashPassword(c.password);
    const result = db
      .prepare("INSERT OR IGNORE INTO users (username, password, created_at) VALUES (?, ?, ?)")
      .run(c.name, hash, Date.now());
    if (!result.changes) return res.status(409).json({ error: "Username sudah dipakai." });
    logger.info("user.register", { userId: Number(result.lastInsertRowid) });
    session(res, { id: Number(result.lastInsertRowid), username: c.name }, 201);
  });

  app.post("/api/login", limit, async (req, res) => {
    const c = credentials(req);
    const user = c && db.prepare("SELECT * FROM users WHERE username = ?").get(c.name);
    if (!user || !(await checkPassword(c.password, user.password))) {
      logger.warn("user.login_failed", { ip: req.ip });
      return res.status(401).json({ error: "Username atau password salah." });
    }
    logger.info("user.login", { userId: user.id });
    session(res, user);
  });

  app.post("/api/demo", limit, (req, res) => {
    const user = seedDemo(db);
    logger.info("user.demo", { userId: user.id });
    session(res, user, 201);
  });

  app.post("/api/logout", auth, (req, res) => {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(req.tokenHash);
    res.status(204).end();
  });

  app.use("/api/tasks", auth, taskRoutes(db));

  // Log terbaru untuk demo; mati kalau ADMIN_TOKEN tidak diisi.
  app.get("/api/admin/logs", (req, res) => {
    if (!adminToken || req.get("x-admin-token") !== adminToken) return res.status(404).json({ error: "Tidak ditemukan." });
    res.json(logger.recent());
  });

  app.use("/api", (req, res) => res.status(404).json({ error: "Tidak ditemukan." }));

  const dir = resolve(staticDir);
  if (existsSync(dir)) app.use(express.static(dir));

  app.use((err, req, res, _next) => {
    const status = err.status ?? 500;
    if (status >= 500) logger.error("unhandled", { id: req.id, error: err.message, stack: err.stack });
    res.status(status).json({ error: status >= 500 ? "Terjadi kesalahan di server." : "Permintaan tidak valid." });
  });

  return app;
}
