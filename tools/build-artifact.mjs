// Makes dist/artifact.html for the claude.ai live demo link.
// The demo host adds its own <html>/<head>/<body> wrapper and only allows inline CSS,
// so this strips the wrapper and inlines css/styles.css.
import { readFile, writeFile, mkdir } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const html = await readFile(new URL("index.html", root), "utf8");
const css = await readFile(new URL("css/styles.css", root), "utf8");
const a11y = await readFile(new URL("accessibility.js", root), "utf8").catch(() => "");
const out = html
  .replace(/^[\s\S]*?<head>\s*<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*/, "")
  .replace('<link rel="stylesheet" href="css/styles.css">', () => `<style>\n${css}</style>`)
  .replace('<script src="accessibility.js"></script>', () => `<script>\n${a11y}</script>`)
  .replace(/<\/head>\s*<body>\s*/, "\n")
  .replace(/\s*<\/body>\s*<\/html>\s*$/, "\n");
await mkdir(new URL("dist/", root), { recursive: true });
await writeFile(new URL("dist/artifact.html", root), out);
console.log("wrote dist/artifact.html");
