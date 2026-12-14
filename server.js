
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const ROOT = __dirname;

const DATA_DIR =
  "/data/data/dev.homedroid/files/home/appdata/vikunja";

const FILES_DIR = path.join(DATA_DIR, "files");
const DATABASE = path.join(DATA_DIR, "vikunja.db");

const BINARY = path.join(ROOT, ".runtime", "vikunja");
const CONFIG = path.join(ROOT, "config.yml");

if (!fs.existsSync(BINARY)) {
  console.error("Vikunja binary missing. Run npm run build first.");
  process.exit(1);
}

if (!fs.existsSync(CONFIG)) {
  console.error("config.yml is missing.");
  process.exit(1);
}

try {
  fs.mkdirSync(FILES_DIR, { recursive: true });
  fs.accessSync(DATA_DIR, fs.constants.W_OK);
  fs.accessSync(FILES_DIR, fs.constants.W_OK);
} catch (error) {
  console.error("Cannot access persistent data directory:", error);
  process.exit(1);
}

const port = process.env.PORT || "3003";

const child = spawn(
  BINARY,
  ["--config", CONFIG],
  {
    cwd: ROOT,
    stdio: "inherit",
    env: {
      ...process.env,
      VIKUNJA_SERVICE_INTERFACE: `:${port}`,
      VIKUNJA_DATABASE_PATH: DATABASE,
      VIKUNJA_FILES_BASEPATH: FILES_DIR
    }
  }
);

child.on("error", (error) => {
  console.error("Failed to launch Vikunja:", error);
  process.exit(1);
});

child.on("exit", (code, signal) => {
  console.log(`Vikunja exited: code=${code}, signal=${signal}`);
  process.exit(code || 0);
});

process.on("SIGTERM", () => child.kill("SIGTERM"));
process.on("SIGINT", () => child.kill("SIGINT"));
