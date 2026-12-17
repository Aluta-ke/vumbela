import { cp, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const skip = new Set(["node_modules", "dist", ".git"]);

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const name of await readdir(root)) {
  if (skip.has(name)) continue;
  await cp(path.join(root, name), path.join(dist, name), { recursive: true });
}
console.log("Static site ready in dist/");
