import { createApp } from "./app.js";
import { openDb } from "./db.js";
import { createLogger } from "./logger.js";

const { PORT = 3000, DB_PATH = "data/tugasku.db", LOG_FILE = "data/logs/app.log", ADMIN_TOKEN } = process.env;

const logger = createLogger({ file: LOG_FILE });
const db = openDb(DB_PATH);
const server = createApp({ db, logger, adminToken: ADMIN_TOKEN }).listen(PORT, (err) => {
  if (err) {
    logger.error("server.start_failed", { error: err.message });
    process.exit(1);
  }
  logger.info("server.start", { port: Number(PORT) });
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    logger.info("server.stop", { signal });
    server.close(() => {
      db.close();
      process.exit(0);
    });
    server.closeAllConnections();
  });
}
