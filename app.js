import {
  COPY,
  detectLocaleAsync,
  detectLocaleSync,
  applyLocale,
  persistLocale,
  shareUrlForLocale,
  parseParams,
  STORAGE_KEY,
} from "./i18n.js";
import { getDeployBase } from "./deploy-base.js";

const TECH = [
  "React 19",
  "Supabase",
  "Google Cloud",
  "PWA",
  "Service Worker",
  "View Transitions",
  "Scroll-driven CSS",
  "Web Share",
  "Web Audio",
  "Canvas / WebGPU",
  "TypeScript",
  "i18n auto-detect",
];

let currentLocale = detectLocaleSync().locale;
let currentCopy = COPY[currentLocale];

function fillChips() {
  const ul = document.getElementById("tech-chips");
  TECH.forEach((t) => {
    const li = document.createElement("li");
    li.textContent = t;
    ul.appendChild(li);
  });
}

function registerSW() {
  if (!("serviceWorker" in navigator)) return;
  const base = getDeployBase();
  navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {});
}

class Sky {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.w = 0;
    this.h = 0;
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.addEventListener("resize", () => this.resize(), { passive: true });
    this.resize();
    if (!this.reduced) this.loop();
    else this.drawStatic();
  }

  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.floor((this.w * this.h) / 14000);
    this.particles = Array.from({ length: count }, () => this.spawn());
  }

  spawn(y = Math.random() * this.h) {
    return {
      x: Math.random() * this.w,
      y,
      r: Math.random() * 1.8 + 0.35,
      vy: Math.random() * 1 + 0.35,
      vx: (Math.random() - 0.5) * 0.25,
      a: Math.random() * 0.35 + 0.2,
      hue: Math.random() > 0.7 ? 190 : 0,
    };
  }

  drawParticle(p) {
    if (p.hue) {
      this.ctx.fillStyle = `rgba(0, 240, 255, ${p.a * 0.9})`;
    } else {
      this.ctx.fillStyle = `rgba(255, 255, 255, ${p.a})`;
    }
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawStatic() {
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.particles.forEach((p) => this.drawParticle(p));
  }

  loop() {
    this.ctx.clearRect(0, 0, this.w, this.h);
    for (const p of this.particles) {
      p.y += p.vy;
      p.x += p.vx;
      if (p.y > this.h + 4) Object.assign(p, this.spawn(-4));
      this.drawParticle(p);
    }
    requestAnimationFrame(() => this.loop());
  }
}

function hapticPulse() {
  if (navigator.vibrate) navigator.vibrate(16);
}

const VOICE_DELAY_MS = 2000;
const audioEl = () => document.getElementById("greeting-audio");
const jingleEl = () => document.getElementById("audio-jingle");
const playBtn = () => document.getElementById("btn-play");
let voiceTimer = null;
let startedOnce = false;

function clearVoiceTimer() {
  if (voiceTimer) clearTimeout(voiceTimer);
  voiceTimer = null;
}

function setPlaying(playing) {
  const btn = playBtn();
  if (!btn) return;
  const L = currentCopy;
  btn.classList.toggle("is-playing", playing);
  btn.setAttribute("aria-pressed", String(playing));
  const label = btn.querySelector(".btn-label");
  if (label) label.textContent = playing ? L.btnReplayBusy : L.btnReplay;
}

function stopAudio() {
  clearVoiceTimer();
  jingleEl()?.pause();
  audioEl()?.pause();
  if (jingleEl()) jingleEl().currentTime = 0;
  if (audioEl()) audioEl().currentTime = 0;
  setPlaying(false);
}

async function playSequence({ auto = false } = {}) {
  if (!auto) hapticPulse();
  clearVoiceTimer();
  const jingle = jingleEl();
  const voice = audioEl();
  if (!jingle || !voice) return;

  jingle.pause();
  voice.pause();
  jingle.currentTime = 0;
  voice.currentTime = 0;
  setPlaying(true);

  try {
    await jingle.play();
    voiceTimer = setTimeout(() => {
      voice.play().catch(() => speakFallback());
    }, VOICE_DELAY_MS);
  } catch {
    if (!startedOnce) {
      const unlock = () => {
        document.removeEventListener("pointerdown", unlock);
        playSequence({ auto: true });
      };
      document.addEventListener("pointerdown", unlock, { once: true });
    }
    setPlaying(false);
  }
}

function speakFallback() {
  if (!("speechSynthesis" in window)) return;
  const text = currentCopy.speech;
  const lang = currentLocale === "it" ? "it-IT" : "en-US";
  speechSynthesis.cancel();
  const parts = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  let i = 0;
  const next = () => {
    if (i >= parts.length) {
      setPlaying(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(parts[i]);
    u.lang = lang;
    u.rate = 0.9;
    const voices = speechSynthesis.getVoices();
    const prefer = voices.find((v) =>
      currentLocale === "it"
        ? v.lang.startsWith("it") && /alice|silvia|elsa|federica|isabella|giorgio/i.test(v.name)
        : v.lang.startsWith("en") && /samantha|karen|victoria|sonia|aria|jenny|flo/i.test(v.name)
    );
    const fallback = voices.find((v) => v.lang.startsWith(currentLocale === "it" ? "it" : "en"));
    if (prefer) u.voice = prefer;
    else if (fallback) u.voice = fallback;
    u.onend = () => {
      i += 1;
      next();
    };
    speechSynthesis.speak(u);
  };
  setPlaying(true);
  next();
}

function setLocale(locale, { userChoice = false } = {}) {
  if (locale !== "it" && locale !== "en") return;
  stopAudio();
  currentLocale = locale;
  currentCopy = applyLocale(locale);
  document.documentElement.dataset.locale = locale;
  if (userChoice) persistLocale(locale);

  const url = new URL(location.href);
  url.searchParams.set("lang", locale);
  if (locale === "it") url.searchParams.set("cc", "39");
  else url.searchParams.delete("cc");
  history.replaceState(null, "", url);
}

async function shareLink() {
  const L = currentCopy;
  const shareData = {
    title: L.shareTitle,
    text: L.shareText,
    url: shareUrlForLocale(currentLocale),
  };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(shareData.url);
  } catch {
    /* ignore */
  }
}

function bindUI() {
  const voice = audioEl();
  voice.addEventListener("ended", () => setPlaying(false));
  playBtn()?.addEventListener("click", () => playSequence());
  document.getElementById("btn-share").addEventListener("click", () => shareLink());

  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => setLocale(btn.dataset.langBtn, { userChoice: true }));
  });
}

async function refineLocale() {
  const params = parseParams();
  if (params.get("lang") || params.get("l")) return;

  let stored = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  if (stored === "it" || stored === "en") return;

  const next = await detectLocaleAsync(currentLocale);
  if (next !== currentLocale) {
    setLocale(next, { userChoice: false });
    persistLocale(next);
  }
}

async function init() {
  currentCopy = COPY[currentLocale];
  fillChips();
  registerSW();
  new Sky(document.getElementById("sky"));
  bindUI();
  document.querySelectorAll("[data-lang-btn]").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.langBtn === currentLocale);
    b.setAttribute("aria-pressed", String(b.dataset.langBtn === currentLocale));
  });

  if (navigator.gpu) {
    try {
      const adapter = await navigator.gpu.requestAdapter();
      if (adapter) {
        const li = document.createElement("li");
        li.textContent = "WebGPU";
        document.getElementById("tech-chips").appendChild(li);
      }
    } catch {
      /* ignore */
    }
  }

  refineLocale().then(() => {
    if (!startedOnce) {
      startedOnce = true;
      playSequence({ auto: true });
    }
  });
}

init();