import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const runsDir = resolve(process.cwd(), "scratch", "runs");

export default defineConfig({
  server: {
    host: "127.0.0.1"
  },
  plugins: [
    {
      name: "codex-latest-character",
      configureServer(server) {
        server.middlewares.use("/__codex/latest-character", (_request, response) => {
          response.setHeader("Cache-Control", "no-store");

          const latestCharacterPath = findLatestCharacterPath();
          if (!latestCharacterPath || !existsSync(latestCharacterPath)) {
            response.statusCode = 404;
            response.end(JSON.stringify({ error: "latest character not found" }));
            return;
          }

          try {
            const characterJson = readFileSync(latestCharacterPath, "utf8");
            response.setHeader("Content-Type", "application/json; charset=utf-8");
            response.end(characterJson);
          } catch (error) {
            response.statusCode = 500;
            response.end(JSON.stringify({ error: error instanceof Error ? error.message : "read failed" }));
          }
        });
      }
    }
  ]
});

function findLatestCharacterPath() {
  const candidates = readdirSync(runsDir)
    .map((name) => {
      const match = name.match(/^run-(\d+)\.character\.json$/);
      return match ? { name, number: Number(match[1]) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.number - a.number);

  return candidates[0] ? resolve(runsDir, candidates[0].name) : null;
}
