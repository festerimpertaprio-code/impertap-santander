// Vercel publica únicamente dist/. Los JSON siguen alimentando los módulos del navegador.
import { createHash } from "node:crypto";
import { branchCard } from "../js/branches.js";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { escapeHTML as escape, safeLink } from "../js/ui.js";
import { slideMarkup } from "../js/carousel.js";
import { productCard, categories } from "../js/products.js";

const collection = async (name) => JSON.parse(await readFile(`data/${name}.json`, "utf8"));
const [hero, branches, catalog] = await Promise.all(["hero", "sucursales", "productos"].map(collection));
const products = catalog.items.filter(p => p.activo !== false).sort((a, b) => a.orden - b.orden)
  .map((product, i) => ({ ...product, id: product.id || String(i + 1) }));

function region(html, name, content) {
  const marker = `<!-- cms:${name} -->`;
  const start = html.indexOf(marker);
  const end = html.indexOf("<!-- /cms -->", start);
  if (start < 0 || end < 0) throw new Error(`Falta la región ${name}`);
  return html.slice(0, start + marker.length) + content + html.slice(end);
}

// Convertir únicamente los horarios reconocibles del CMS, sin inventar días ni horas.
function openingHours(text = "") {
  const specifications = [];
  const periods = text.matchAll(/(lun(?:es)?\s*[–-]\s*vie(?:rnes)?|s[aá]b(?:ado)?)\s*(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/gi);
  for (const match of periods) {
    const weekdays = /^lun/i.test(match[1])
      ? ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
      : ["Saturday"];
    specifications.push({ "@type": "OpeningHoursSpecification", dayOfWeek: weekdays,
      opens: match[2].padStart(5, "0"), closes: match[3].padStart(5, "0") });
  }
  return specifications;
}

let home = await readFile("index.html", "utf8");
const firstSlide = hero.diapositivas?.[0];
let slide = firstSlide ? slideMarkup(firstSlide, 0) : "";
// Si Pages CMS sustituye el original, usa inmediatamente la imagen nueva.
if (firstSlide?.imagen?.replace(/^\//, "") === "assets/hero.webp") {
  const digest = createHash("sha256").update(await readFile("assets/hero.webp")).digest("hex");
  if (digest === "d93057200485f114a14b2707cd29b3719817621b3c641840a57e93fa02d44394") {
    slide = slide.replace("<img ", '<img srcset="assets/hero-480.webp 480w, assets/hero-768.webp 768w, assets/hero.webp 1040w" sizes="(max-width: 700px) calc(100vw - 40px), (min-width: 1440px) 583px, 44vw" ');
  }
}
home = region(home, "hero-slide", slide);
home = region(home, "branches", branches.items.slice().sort((a, b) => a.orden - b.orden).map(branchCard).join("\n"));
home = region(home, "featured", products.filter(p => p.destacado).slice(0, 4).map(p => productCard(p)).join("\n"));
for (const [selector, value] of [
  ['<span data-hero-eyebrow>', hero.eyebrow], ['<span class="hero-title-line">', hero.titulo],
  ['<span class="hero-accent">', hero.titulo_acento], ['<p class="lead">', hero.descripcion],
  ['<span data-label>', hero.boton_titulo]
]) {
  home = home.replace(new RegExp(`(${selector})[^<]*`), (_, tag) => tag + escape(value));
}
home = home.replace(/(<div class="hero-actions">\s*<a class="btn primary" href=")[^"]*/, (_, prefix) => prefix + escape(safeLink(hero.boton_link)));
home = home.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open, body, close) => {
  const org = JSON.parse(body);
  org.department = branches.items.map(b => ({
    "@type": "HardwareStore", name: b.nombre, hasMap: b.maps_url, telephone: b.telefono,
    ...(openingHours(b.horario).length ? { openingHoursSpecification: openingHours(b.horario) } : {}),
    address: { "@type": "PostalAddress", streetAddress: b.direccion, addressRegion: "Hidalgo", addressCountry: "MX" }
  }));
  return open + "\n" + JSON.stringify(org, null, 2).replaceAll("<", "\\u003c") + "\n    " + close;
});
let listing = await readFile("productos.html", "utf8");
listing = region(listing, "catalog", products.slice(0, 24).map(p => productCard(p, true)).join("\n"));
listing = listing.replace(/(<button type="button" class="btn secondary" id="load-more")(?: hidden)?/, (_, tag) => tag + (products.length <= 24 ? " hidden" : ""));
listing = region(listing, "filters", ["Todos", ...categories(products)].map((name, i) =>
  `<button class="pill" type="button" data-filter="${escape(name)}" aria-pressed="${i === 0}">${escape(name)}</button>`).join(""));
listing = listing.replace(/(<p id="result-count"[^>]*>)[^<]*/, (_, open) => open + products.length + (products.length === 1 ? " producto" : " productos"));

await mkdir("dist", { recursive: true });
await Promise.all(["assets", "css", "data", "js", "robots.txt", "sitemap.xml"].map(name => cp(name, "dist/" + name, { recursive: true })));
await Promise.all([writeFile("dist/index.html", home), writeFile("dist/productos.html", listing)]);
