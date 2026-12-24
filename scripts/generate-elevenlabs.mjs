#!/usr/bin/env node
/**
 * Rigenera audio/augurio.mp3 con ElevenLabs.
 * Richiede ELEVENLABS_API_KEY nell'ambiente (o in buon-natale-pwa/.env).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = resolve(root, ".env");

function loadEnv() {
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))
      v = v.slice(1, -1);
    if (!process.env[m[1]]) process.env[m[1]] = v;
  }
}

loadEnv();

const API_KEY = process.env.ELEVENLABS_API_KEY || process.env.XI_API_KEY;
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "pNInz6obpgDQGcFmaJgB";
const MODEL = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";

const locale = process.argv[2] === "en" ? "en" : "it";
const TEXTS = {
  it: "Buon Natale duemilaventisei. Un augurio di serenità a te e a chi ti è vicino. Roberto Rabacchi Santagata.",
  en: "Merry Christmas twenty twenty-six. Wishing you peace and time with those who matter. Roberto Rabacchi Santagata.",
};
const TEXT = TEXTS[locale];
const outFile = locale === "en" ? "audio/augurio-en.mp3" : "audio/augurio-it.mp3";

if (!API_KEY) {
  console.error("Manca ELEVENLABS_API_KEY. Imposta in .env o ambiente.");
  process.exit(1);
}

const url = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`;
const res = await fetch(url, {
  method: "POST",
  headers: {
    "xi-api-key": API_KEY,
    "Content-Type": "application/json",
    Accept: "audio/mpeg",
  },
  body: JSON.stringify({
    text: TEXT,
    model_id: MODEL,
    voice_settings: { stability: 0.55, similarity_boost: 0.78, style: 0.25, use_speaker_boost: true },
  }),
});

if (!res.ok) {
  console.error("ElevenLabs errore:", res.status, await res.text());
  process.exit(1);
}

const buf = Buffer.from(await res.arrayBuffer());
writeFileSync(resolve(root, outFile), buf);
console.log("Scritto", outFile, buf.length, "bytes");