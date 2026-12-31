// Runs after `next build`. On Windows, Next 16.5 writes a page's preload files into folders
// (__next.products/$d$slug/__PAGE__.txt), but the site asks for them by one flat name
// (__next.products.$d$slug.__PAGE__.txt), so every preload is a 404. This moves them.
// On Mac and Linux the names are already right and there is nothing to do.
import { readdirSync, renameSync, rmSync } from "node:fs";
import { join, relative, sep } from "node:path";

const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));

let moved = 0;
const visit = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const at = join(dir, e.name);
    if (!e.name.startsWith("__next.")) { visit(at); continue; }
    for (const file of files(at)) { renameSync(file, join(dir, relative(dir, file).split(sep).join("."))); moved++; }
    rmSync(at, { recursive: true });
  }
};
visit("out");
if (moved) console.log(`Renamed ${moved} preload files`);
