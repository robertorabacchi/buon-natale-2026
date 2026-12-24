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
  "OKLCH / HSL tokens",
];

const params = new URLSearchParams(location.search);
const nome = params.get("nome") || params.get("n");

function personalize() {
  if (!nome) return;
  const from = document.querySelector(".from-line");
  const safe = document.createElement("span");
  safe.textContent = nome;
  from.textContent = "";
  from.append("Per ", safe, " — Roberto Rabacchi Santagata");
}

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
  navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {});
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

const audioEl = () => document.getElementById("greeting-audio");
const playBtn = () => document.getElementById("btn-play");

function setPlaying(playing) {
  const btn = playBtn();
  btn.classList.toggle("is-playing", playing);
  btn.setAttribute("aria-pressed", String(playing));
  btn.querySelector(".btn-label").textContent = playing ? "In riproduzione…" : "Ascolta l'augurio";
}

async function playGreeting() {
  const el = audioEl();
  hapticPulse();
  try {
    el.currentTime = 0;
    await el.play();
    setPlaying(true);
  } catch {
    speakFallback();
  }
}

function speakFallback() {
  if (!("speechSynthesis" in window)) return;
  const text =
    "Buon Natale duemilaventisei. Un augurio di serenità a te e a chi ti è vicino. Roberto Rabacchi Santagata.";
  speechSynthesis.cancel();
  const parts = text.split(". ").filter(Boolean);
  let i = 0;
  const next = () => {
    if (i >= parts.length) {
      setPlaying(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(parts[i] + (i < parts.length - 1 ? "." : ""));
    u.lang = "it-IT";
    u.rate = 0.9;
    u.pitch = 1;
    const voices = speechSynthesis.getVoices();
    const prefer = voices.find((v) => /it/i.test(v.lang) && /alice|luca|silvia|giorgio/i.test(v.name));
    const it = prefer || voices.find((v) => v.lang.startsWith("it"));
    if (it) u.voice = it;
    u.onend = () => {
      i += 1;
      next();
    };
    speechSynthesis.speak(u);
  };
  setPlaying(true);
  next();
}

async function shareLink() {
  const url = new URL(location.href);
  const shareData = {
    title: "Buon Natale 2026",
    text: "Buon Natale 2026 — Roberto Rabacchi Santagata",
    url: url.toString(),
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
    await navigator.clipboard.writeText(url.toString());
  } catch {
    /* ignore */
  }
}

function bindUI() {
  const el = audioEl();
  el.addEventListener("ended", () => setPlaying(false));
  el.addEventListener("pause", () => {
    if (el.currentTime < el.duration - 0.2) setPlaying(false);
  });
  playBtn().addEventListener("click", () => {
    if (el.paused) playGreeting();
    else {
      el.pause();
      setPlaying(false);
    }
  });
  document.getElementById("btn-share").addEventListener("click", () => shareLink());
}

async function init() {
  personalize();
  fillChips();
  registerSW();
  new Sky(document.getElementById("sky"));
  bindUI();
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
}

init();