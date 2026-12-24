import { detectLocaleSync, applyLocale, persistLocale } from "./i18n.js";

const { locale, source } = detectLocaleSync();
applyLocale(locale);
if (source === "url" || source === "storage") persistLocale(locale);
document.documentElement.dataset.locale = locale;