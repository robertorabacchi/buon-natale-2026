export const STORAGE_KEY = "natale2026-locale";

export const COPY = {
  it: {
    htmlLang: "it",
    title: "Buon Natale 2026",
    metaDescription:
      "Buon Natale 2026 — augurio da Roberto Rabacchi Santagata. Digital engineering in anteprima.",
    fromLine: "Roberto Rabacchi Santagata",
    fromLineNamed: (name) => `Per ${name} — Roberto Rabacchi Santagata`,
    titleLine1: "Buon Natale",
    titleLine2: "2026",
    btnListen: "Ascolta l'augurio",
    btnPlaying: "In riproduzione…",
    btnShare: "Condividi",
    stackHeading: "Utilizziamo in anteprima le versioni più evolute dello stack tecnologico",
    stackLead:
      "Questa pagina è una dimostrazione live delle stesse fondamenta che usiamo su asset digitali e industriali: PWA, performance e API web di ultima generazione.",
    claim:
      "Digital engineering, meccatronica e architettura cognitiva: tre competenze, lo stesso livello di rigore. In Italia siamo tra i primi a unire web enterprise e automazione industriale con questo metodo.",
    brandDe: "Ingegneria digitale · React · Supabase · GCP",
    brandEcs: "Meccatronica e automazione industriale",
    brandTca: "Architettura cognitiva e digital engineering",
    brandsAria: "Siti del gruppo",
    signature: "© 2026 Roberto Rabacchi Santagata",
    shareTitle: "Buon Natale 2026",
    shareText: "Buon Natale 2026 — Roberto Rabacchi Santagata",
    speech:
      "Buon Natale duemilaventisei. Un augurio di serenità a te e a chi ti è vicino. Roberto Rabacchi Santagata.",
    audioSrc: "audio/augurio-it.mp3",
    langSwitchAria: "Lingua",
    langIt: "IT",
    langEn: "EN",
  },
  en: {
    htmlLang: "en",
    title: "Merry Christmas 2026",
    metaDescription:
      "Merry Christmas 2026 — greetings from Roberto Rabacchi Santagata. Digital engineering preview.",
    fromLine: "Roberto Rabacchi Santagata",
    fromLineNamed: (name) => `For ${name} — Roberto Rabacchi Santagata`,
    titleLine1: "Merry Christmas",
    titleLine2: "2026",
    btnListen: "Listen to the greeting",
    btnPlaying: "Playing…",
    btnShare: "Share",
    stackHeading: "We preview the most advanced versions of our technology stack",
    stackLead:
      "This page is a live demonstration of the same foundations we use for digital and industrial assets: PWA, performance, and next-generation web APIs.",
    claim:
      "Digital engineering, mechatronics, and cognitive architecture: three disciplines, the same level of rigor. In Italy we are among the first to unite enterprise web and industrial automation with this approach.",
    brandDe: "Digital engineering · React · Supabase · GCP",
    brandEcs: "Mechatronics and industrial automation",
    brandTca: "Cognitive architecture and digital engineering",
    brandsAria: "Group websites",
    signature: "© 2026 Roberto Rabacchi Santagata",
    shareTitle: "Merry Christmas 2026",
    shareText: "Merry Christmas 2026 — Roberto Rabacchi Santagata",
    speech:
      "Merry Christmas twenty twenty-six. Wishing you peace and time with those who matter. Roberto Rabacchi Santagata.",
    audioSrc: "audio/augurio-en.mp3",
    langSwitchAria: "Language",
    langIt: "IT",
    langEn: "EN",
  },
};

const IT_PHONE = /^\+?39\d{6,12}$/;

export function parseParams() {
  return new URLSearchParams(location.search);
}

/** Regole URL / telefono WhatsApp (+39 → IT) */
export function localeFromUrl(params) {
  const lang = (params.get("lang") || params.get("l") || "").toLowerCase();
  if (lang === "it" || lang === "en") return lang;

  const cc = params.get("cc") || params.get("country");
  if (cc === "39" || cc === "+39" || cc === "IT") return "it";

  for (const key of ["tel", "wa", "phone", "whatsapp"]) {
    const raw = params.get(key);
    if (!raw) continue;
    const digits = raw.replace(/[^\d+]/g, "");
    if (digits.startsWith("+39") || digits.startsWith("39")) return "it";
    if (IT_PHONE.test(digits.replace(/\s/g, ""))) return "it";
  }

  return null;
}

export function localeFromNavigator() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  const primary = (langs[0] || "").toLowerCase();
  const fromWa = /whatsapp|wa\.me/i.test(document.referrer || "");

  if (fromWa) {
    const itLang = langs.some((l) => l.toLowerCase().startsWith("it"));
    if (itLang && (tz === "Europe/Rome" || tz.startsWith("Europe/") && primary.startsWith("it")))
      return "it";
  }

  return null;
}

export function detectLocaleSync() {
  const params = parseParams();
  const fromUrl = localeFromUrl(params);
  if (fromUrl) return { locale: fromUrl, source: "url" };

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "it" || stored === "en") return { locale: stored, source: "storage" };
  } catch {
    /* private mode */
  }

  const nav = localeFromNavigator();
  if (nav) return { locale: nav, source: "navigator" };

  return { locale: "en", source: "default" };
}

export async function detectLocaleAsync(current) {
  if (parseParams().get("lang") || parseParams().get("l")) return current;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "it" || stored === "en") return stored;
  } catch {
    /* ignore */
  }

  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch("https://www.cloudflare.com/cdn-cgi/trace", {
      signal: ctrl.signal,
      cache: "no-store",
    });
    clearTimeout(t);
    const body = await res.text();
    const loc = body.match(/loc=([A-Z]{2})/)?.[1];
    if (loc === "IT") return "it";
  } catch {
    /* offline / blocked */
  }

  return current;
}

export function applyLocale(locale) {
  const L = COPY[locale] || COPY.en;
  document.documentElement.lang = L.htmlLang;

  const titleEl = document.querySelector("title");
  if (titleEl) titleEl.textContent = L.title;

  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", L.metaDescription);

  const map = {
    ".from-line": null,
    ".title .line:first-child": L.titleLine1,
    ".title .year-line": L.titleLine2,
    "#stack-heading": L.stackHeading,
    ".section-lead": L.stackLead,
    ".claim": L.claim,
    ".brand-card:nth-child(1) .brand-desc": L.brandDe,
    ".brand-card:nth-child(2) .brand-desc": L.brandEcs,
    ".brand-card:nth-child(3) .brand-desc": L.brandTca,
    ".signature": L.signature,
  };

  for (const [sel, text] of Object.entries(map)) {
    if (text == null) continue;
    const el = document.querySelector(sel);
    if (el) el.textContent = text;
  }

  const nome = parseParams().get("nome") || parseParams().get("n");
  const from = document.querySelector(".from-line");
  if (from) from.textContent = nome ? L.fromLineNamed(nome) : L.fromLine;

  const brands = document.querySelector(".brand-grid");
  if (brands) brands.setAttribute("aria-label", L.brandsAria);

  const btnLabel = document.querySelector(".btn-label");
  const btn = document.getElementById("btn-play");
  if (btnLabel && btn && btn.getAttribute("aria-pressed") !== "true" && !btn.classList.contains("is-playing")) {
    btnLabel.textContent = L.btnListen;
  }

  const shareBtn = document.getElementById("btn-share");
  if (shareBtn) shareBtn.textContent = L.btnShare;

  const audio = document.getElementById("greeting-audio");
  if (audio && audio.getAttribute("data-locale") !== locale) {
    audio.pause();
    audio.src = L.audioSrc;
    audio.setAttribute("data-locale", locale);
    audio.load();
  }

  document.querySelectorAll("[data-lang-btn]").forEach((b) => {
    const active = b.dataset.langBtn === locale;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", String(active));
  });

  const switcher = document.querySelector(".lang-switch");
  if (switcher) switcher.setAttribute("aria-label", L.langSwitchAria);

  return L;
}

export function persistLocale(locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }
}

/** Link WhatsApp verso numero +39 include hint cc=39 per forzare IT */
export function shareUrlForLocale(locale) {
  const url = new URL(location.href);
  url.searchParams.delete("lang");
  url.searchParams.delete("l");
  if (locale === "it") url.searchParams.set("cc", "39");
  else url.searchParams.set("lang", "en");
  return url.toString();
}