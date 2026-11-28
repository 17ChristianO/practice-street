// Makes the coach's voice clips with ElevenLabs.
// Usage:  ELEVENLABS_API_KEY=sk_... node tools/generate-voice.mjs [lineId ...]
// With no ids it records only lines that have no clip yet (FORCE=1 re-records everything).
// Optional: VOICE_ID=<elevenlabs voice id>  MODEL_ID=eleven_multilingual_v2
// Reads the lines from the <script id="coach-lines"> block in index.html and
// writes audio/<id>.mp3 plus audio/manifest.json (the app only plays clips listed there,
// and falls back to the browser's own voice for anything missing).
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const key = process.env.ELEVENLABS_API_KEY;
if (!key) { console.error("Set ELEVENLABS_API_KEY first."); process.exit(1); }
const voice = process.env.VOICE_ID || "Xb7hH8MSUJpSbSDYk0k2"; // "Alice", a clear British voice from the default library
const model = process.env.MODEL_ID || "eleven_multilingual_v2";

const html = await readFile(join(root, "index.html"), "utf8");
const m = html.match(/<script id="coach-lines" type="application\/json">([\s\S]*?)<\/script>/);
const lines = JSON.parse(m[1]);
// Short versions are recorded as s_<id>
const ms = html.match(/<script id="coach-short" type="application\/json">([\s\S]*?)<\/script>/);
if (ms) for (const [id, text] of Object.entries(JSON.parse(ms[1]))) lines["s_" + id] = text;
const force = process.env.FORCE === "1";
const only = process.argv.slice(2);
const outDir = join(root, "audio");
await mkdir(outDir, { recursive: true });

for (const [id, text] of Object.entries(lines)) {
  if (only.length && !only.includes(id)) continue;
  // Skip lines that already have a clip, unless named on the command line or FORCE=1
  if (!only.length && !force) { try { await readFile(join(outDir, `${id}.mp3`)); continue; } catch {} }
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: model, voice_settings: { stability: 0.6, similarity_boost: 0.8, style: 0.15, speed: 0.92 } })
  });
  if (!res.ok) { console.error(`${id}: ${res.status} ${await res.text()}`); continue; }
  await writeFile(join(outDir, `${id}.mp3`), Buffer.from(await res.arrayBuffer()));
  console.log(`ok  ${id}`);
}

const have = (await readdir(outDir)).filter(f => f.endsWith(".mp3")).map(f => f.slice(0, -4)).filter(id => id in lines);
await writeFile(join(outDir, "manifest.json"), JSON.stringify({ voice, model, lines: have }, null, 2));
console.log(`manifest: ${have.length}/${Object.keys(lines).length} lines have audio`);
