// Stage only the game build for Pages. Leave source, docs and repo settings alone.
import { readFile, writeFile, cp, readdir, rm } from "node:fs/promises";
const assets = new URL("../../assets/", import.meta.url);
const dist = new URL("../dist/", import.meta.url);
const html = await readFile(new URL("index.html", dist), "utf8");
const files = await readdir(new URL("assets/", dist));
if (!files.length || !html.includes("/GoldRush/assets/client-"))
  throw Error("Build before staging");
await cp(new URL("assets/", dist), assets, { recursive: true });
await writeFile(new URL("../index.html", assets), html);
for (const f of await readdir(assets))
  if (!files.includes(f) && /^(client-|chunk-|index-)[\w-]+\.(js|css)$/.test(f))
    await rm(new URL(f, assets));
