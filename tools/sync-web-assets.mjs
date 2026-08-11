import { cp, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "packs/regions/pittsburgh/open_geodata/prototype_map.json");
const destination = resolve(
  root,
  "apps/web/public/packs/regions/pittsburgh/open_geodata/prototype_map.json"
);

await mkdir(dirname(destination), { recursive: true });
await cp(source, destination);
console.log("Synced compact Pittsburgh prototype map for the web build.");
