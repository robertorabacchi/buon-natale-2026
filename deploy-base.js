/** Percorso base su Netlify: /natale/ (DE/ECS) o ./ in locale */
export function getDeployBase() {
  const host = location.hostname.toLowerCase();
  const path = location.pathname;
  if (host === "thecognitivearchitect.ai" || host === "www.thecognitivearchitect.ai") return "/natale/";
  if (host.startsWith("natale.")) return "/natale/";
  if (path === "/natale" || path.startsWith("/natale/")) return "/natale/";
  return "./";
}

export function assetPath(relative) {
  const base = getDeployBase();
  return `${base}${relative.replace(/^\.\//, "")}`;
}

export function installDeployBase() {
  const href = getDeployBase();
  let el = document.querySelector("base[data-natale-base]");
  if (!el) {
    el = document.createElement("base");
    el.setAttribute("data-natale-base", "1");
    document.head.prepend(el);
  }
  el.href = href;
  document.documentElement.dataset.base = href;
}