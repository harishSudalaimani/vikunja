
const fs = require("fs");
const path = require("path");
const https = require("https");
const extract = require("extract-zip");

const VERSION = "2.8.0";
const ARCHIVE =
  `vikunja-v${VERSION}-linux-arm64-full.zip`;

const URL =
  `https://dl.vikunja.io/vikunja/v${VERSION}/${ARCHIVE}`;

const RUNTIME_DIR = path.join(__dirname, ".runtime");
const ZIP_PATH = path.join(__dirname, "vikunja.zip");

function download(url, destination) {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (
        response.statusCode >= 300 &&
        response.statusCode < 400 &&
        response.headers.location
      ) {
        response.resume();
        return resolve(
          download(response.headers.location, destination)
        );
      }

      if (response.statusCode !== 200) {
        response.resume();
        return reject(
          new Error(`Download failed: HTTP ${response.statusCode}`)
        );
      }

      const output = fs.createWriteStream(destination);

      response.pipe(output);

      output.on("finish", () => {
        output.close(resolve);
      });

      output.on("error", reject);
    }).on("error", reject);
  });
}

function findBinary(directory) {
  for (const item of fs.readdirSync(directory, {
    withFileTypes: true
  })) {
    const fullPath = path.join(directory, item.name);

    if (item.isDirectory()) {
      const found = findBinary(fullPath);
      if (found) return found;
    }

    if (
      item.isFile() &&
      (
        item.name === `vikunja-v${VERSION}-linux-arm64` ||
        item.name === "vikunja"
      )
    ) {
      return fullPath;
    }
  }

  return null;
}

async function main() {
  if (process.platform !== "linux" || process.arch !== "arm64") {
    throw new Error(
      `Expected Linux ARM64, got ${process.platform}/${process.arch}`
    );
  }

  console.log(`Downloading Vikunja v${VERSION} for Linux ARM64`);

  fs.rmSync(RUNTIME_DIR, { recursive: true, force: true });
  fs.mkdirSync(RUNTIME_DIR, { recursive: true });

  await download(URL, ZIP_PATH);

  console.log("Extracting Vikunja archive...");

  await extract(ZIP_PATH, { dir: RUNTIME_DIR });

  const binary = findBinary(RUNTIME_DIR);

  if (!binary) {
    throw new Error(
      "Could not find the Vikunja executable in the archive"
    );
  }

  const target = path.join(RUNTIME_DIR, "vikunja");

  fs.copyFileSync(binary, target);
  fs.chmodSync(target, 0o755);

  fs.rmSync(ZIP_PATH, { force: true });

  console.log("Vikunja binary installed successfully.");
}

main().catch((error) => {
  console.error("Vikunja installation failed:", error);
  process.exit(1);
});
