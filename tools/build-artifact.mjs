// Makes dist/artifact.html for the claude.ai live demo (which adds its own <html>/<head>/<body> wrapper).
import { readFile, writeFile, mkdir } from "node:fs/promises";
const s = await readFile(new URL("../index.html", import.meta.url), "utf8");
const out = s.replace(/^[\s\S]*?<head>\s*<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*/, "")
  .replace(/<\/head>\s*<body>\s*/, "\n").replace(/\s*<\/body>\s*<\/html>\s*$/, "\n");
await mkdir(new URL("../dist/", import.meta.url), { recursive: true });
await writeFile(new URL("../dist/artifact.html", import.meta.url), out);
console.log("wrote dist/artifact.html");
