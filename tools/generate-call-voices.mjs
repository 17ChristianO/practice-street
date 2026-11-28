// Records the scam phone call with ElevenLabs: one voice per role, so the caller, the 159 line
// and the real bank sound like different people.
// Usage:  ELEVENLABS_API_KEY=sk_... node tools/generate-call-voices.mjs [lineId ...]
// Reads the <script id="call-lines"> block in index.html and writes audio/call_<id>.mp3
// plus audio/call-manifest.json (the app only plays clips listed there, and uses the
// browser's own voice for anything missing). Sam's lines are recorded by generate-voice.mjs.
// Change a voice with CALLER_VOICE_ID, LINE159_VOICE_ID or BANK_VOICE_ID.
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const key = process.env.ELEVENLABS_API_KEY;
if (!key) { console.error("Set ELEVENLABS_API_KEY first."); process.exit(1); }
const model = process.env.MODEL_ID || "eleven_multilingual_v2";

// Voices from the ElevenLabs default library (check they're in yours, or set your own IDs).
const VOICES = {
  // "George": warm, friendly British man. Scammers sound nice, not menacing, so the lesson is realistic.
  caller: { id: process.env.CALLER_VOICE_ID || "JBFqnCBsd6RMkjVDRZzb", settings: { stability: 0.4, similarity_boost: 0.8, style: 0.3, speed: 1.0 } },
  // "Lily": calm, clear British woman, for the automated 159 practice line.
  line159: { id: process.env.LINE159_VOICE_ID || "pFZP5JQG7iQjIQuC4Bku", settings: { stability: 0.8, similarity_boost: 0.8, style: 0.0, speed: 0.92 } },
  // "Daniel": steady British man, for the real bank's fraud team.
  bank: { id: process.env.BANK_VOICE_ID || "onwK4e9ZLuTAKqWW03F9", settings: { stability: 0.65, similarity_boost: 0.8, style: 0.1, speed: 0.95 } }
};

const html = await readFile(join(root, "index.html"), "utf8");
const m = html.match(/<script id="call-lines" type="application\/json">([\s\S]*?)<\/script>/);
if (!m) { console.error("No call-lines block found in index.html."); process.exit(1); }
const lines = JSON.parse(m[1]);
const only = process.argv.slice(2);
const outDir = join(root, "audio");
await mkdir(outDir, { recursive: true });

for (const [id, { role, text }] of Object.entries(lines)) {
  if (only.length && !only.includes(id)) continue;
  const v = VOICES[role];
  if (!v) { console.error(`${id}: unknown role "${role}"`); continue; }
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.id}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: model, voice_settings: v.settings })
  });
  if (!res.ok) { console.error(`${id}: ${res.status} ${await res.text()}`); continue; }
  await writeFile(join(outDir, `call_${id}.mp3`), Buffer.from(await res.arrayBuffer()));
  console.log(`ok  ${id} (${role})`);
}

const have = (await readdir(outDir)).filter(f => /^call_.+\.mp3$/.test(f)).map(f => f.slice(5, -4)).filter(id => id in lines);
await writeFile(join(outDir, "call-manifest.json"), JSON.stringify({ model, voices: Object.fromEntries(Object.entries(VOICES).map(([r, v]) => [r, v.id])), lines: have }, null, 2));
console.log(`call manifest: ${have.length}/${Object.keys(lines).length} lines have audio`);
