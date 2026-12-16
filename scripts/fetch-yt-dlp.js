// Downloads the standalone yt-dlp binary into ./bin/yt-dlp during `npm install`.
// This runs on your machine AND on Vercel's build step, so the binary is always
// freshly fetched for the platform the app is being built on.
const fs = require("fs");
const path = require("path");
const https = require("https");

const BIN_DIR = path.join(__dirname, "..", "bin");
const BIN_PATH = path.join(BIN_DIR, "yt-dlp");
// IMPORTANT: the plain "yt-dlp" release asset is a Python zipapp — it needs a
// system Python interpreter to run, which Vercel's Node.js functions don't
// have ("env: 'python3': No such file or directory"), so it silently failed
// on every single link. "yt-dlp_linux" is the real standalone binary (Python
// bundled in), which is what actually runs on Vercel.
const URL =
  "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux";

function download(url, dest, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 5) return reject(new Error("Too many redirects"));
    https
      .get(url, (res) => {
        if (
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          res.resume();
          return resolve(download(res.headers.location, dest, redirects + 1));
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`Request failed: ${res.statusCode}`));
        }
        const file = fs.createWriteStream(dest);
        res.pipe(file);
        file.on("finish", () => file.close(resolve));
        file.on("error", reject);
      })
      .on("error", reject);
  });
}

(async () => {
  try {
    fs.mkdirSync(BIN_DIR, { recursive: true });
    console.log("Downloading yt-dlp binary...");
    await download(URL, BIN_PATH);
    fs.chmodSync(BIN_PATH, 0o755);
    console.log("yt-dlp binary ready at", BIN_PATH);
  } catch (err) {
    console.error(
      "Could not download yt-dlp automatically:",
      err.message,
      "\nIf bin/yt-dlp is already committed to the repo this is fine; otherwise download it manually from https://github.com/yt-dlp/yt-dlp/releases/latest and place it at bin/yt-dlp"
    );
    // Don't fail the whole install if a binary is already present.
    if (!fs.existsSync(BIN_PATH)) process.exitCode = 0;
  }
})();
