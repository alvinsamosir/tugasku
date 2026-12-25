import { appendFileSync, mkdirSync, renameSync, statSync } from "node:fs";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_RECENT = 200;

// Custom logger: satu baris JSON per kejadian ke stdout, memori, dan (opsional) file.
export function createLogger({ file, silent = false } = {}) {
  const recent = [];
  if (file) mkdirSync(dirname(file), { recursive: true });

  function write(level, msg, meta = {}) {
    const entry = { time: new Date().toISOString(), level, msg, ...meta };
    const line = JSON.stringify(entry);
    recent.push(entry);
    if (recent.length > MAX_RECENT) recent.shift();
    if (!silent) process.stdout.write(line + "\n");
    if (!file) return;
    try {
      if ((statSync(file, { throwIfNoEntry: false })?.size ?? 0) > MAX_BYTES) renameSync(file, `${file}.1`);
      appendFileSync(file, line + "\n");
    } catch (err) {
      process.stderr.write(`gagal menulis log: ${err.message}\n`);
    }
  }

  return {
    info: (msg, meta) => write("info", msg, meta),
    warn: (msg, meta) => write("warn", msg, meta),
    error: (msg, meta) => write("error", msg, meta),
    recent: () => [...recent],
    // Middleware: mencatat tiap request API tanpa body/header agar password & token tidak bocor.
    requests: (req, res, next) => {
      const start = Date.now();
      req.id = randomUUID();
      res.setHeader("X-Request-Id", req.id);
      const path = req.originalUrl.split("?")[0];
      res.on("finish", () => {
        if (path === "/api/health") return;
        const level = res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info";
        write(level, "request", {
          id: req.id, method: req.method, path, status: res.statusCode,
          ms: Date.now() - start, userId: req.user?.id,
        });
      });
      next();
    },
  };
}
