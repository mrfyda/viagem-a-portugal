// Copy maplibre-gl's web worker into `public/` so Metro serves it.
//
// maplibre-gl v6 no longer inlines its web worker: it ships `dist/maplibre-gl-worker.mjs`
// and resolves it from `import.meta.url` — which a bundler's module graph can't
// provide (Metro's web bundle has no `import.meta.url`). The v5→v6 migration
// guide's answer for bundlers is a one-time `setWorkerUrl()` pointing at a copy
// of that file (https://maplibre.org/maplibre-gl-js/docs/guides/v5-to-v6-migration-guide/);
// without it the map stays blank with "Worker failed to load".
//
// `public/` is Metro's static root: files there are served at the app root in
// dev and copied into `dist/` by `expo export`. The copy keeps a .js extension
// because Pages hosts unknown types (like .mjs) as application/octet-stream,
// which a module worker refuses; the worker itself has no imports, so it loads
// as a plain script either way.
//
// Idempotent and cheap (~550 KB copy), so every dev/build script can run it.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = join(here, "..");
const require = createRequire(import.meta.url);

const workerName = "maplibre-gl-worker.js";
const target = join(appRoot, "public", workerName);

const pkgPath = require.resolve("maplibre-gl/package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
const source = join(dirname(pkgPath), "dist", "maplibre-gl-worker.mjs");

mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);

console.log(
  `[sync-maplibre-worker] maplibre-gl@${pkg.version} worker → public/${workerName}`,
);
