const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const PORT = process.env.PORT || 8123;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

const server = http.createServer((req, res) => {
  let file;
  try {
    file = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    file = "/";
  }
  if (file.endsWith("/")) file += "index.html";
  const target = path.join(__dirname, file);
  if (!target.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("forbidden");
    return;
  }
  fs.readFile(target, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 not found");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(target)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`\n  🤣 MEME CAM running at ${url}`);
  console.log(`  (Ctrl+C to stop)\n`);
  exec(`start ${url}`);
});
