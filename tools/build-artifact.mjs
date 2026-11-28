// Makes dist/artifact.html for the claude.ai live demo link.
// The demo host adds its own <html>/<head>/<body> wrapper and only allows inline CSS,
// so this strips the wrapper and inlines css/styles.css and the local scripts.
import { readFile, writeFile, mkdir } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const html = await readFile(new URL("index.html", root), "utf8");
const css = await readFile(new URL("css/styles.css", root), "utf8");
// Every local <script src="..."> (accessibility.js, js/practice-totp.js, vendor/qrcode.js) is inlined too.
const scripts = {};
for (const [, src] of html.matchAll(/<script src="([^":]+)"><\/script>/g)) {
  scripts[src] = (await readFile(new URL(src, root), "utf8").catch(() => "")).replace(/<\/script/gi, "<\\/script");
}
const out = html
  .replace(/^[\s\S]*?<head>\s*<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*/, "")
  .replace('<link rel="stylesheet" href="css/styles.css">', () => `<style>\n${css}</style>`)
  .replace(/<script src="([^":]+)"><\/script>/g, (m, src) => `<script>\n${scripts[src]}</script>`)
  .replace(/<\/head>\s*<body>\s*/, "\n")
  .replace(/\s*<\/body>\s*<\/html>\s*$/, "\n");
await mkdir(new URL("dist/", root), { recursive: true });
await writeFile(new URL("dist/artifact.html", root), out);
console.log("wrote dist/artifact.html");
