import { $, escapeHTML as esc, icon, localImage, openDialog, whatsappUrl } from "./ui.js";

const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});
export const category = product => product.tipo || "Otros";
export const tag = product => [product.etiqueta || product.tipo, product.durabilidad].filter(Boolean).join(" · ");
export function categories(products) {
  return [...new Set(products.map(category))].sort((a, b) => a.localeCompare(b, "es"));
}

export function prepareProducts(items) {
  const products = items
    .filter(product => product.activo !== false)
    .sort((a, b) => a.orden - b.orden)
    .map((product, index) => ({ ...product, id: product.id || String(index + 1) }));
  $("#footer-categories").insertAdjacentHTML(
    "beforeend",
    categories(products)
      .map((group) => `<a href="productos.html?categoria=${encodeURIComponent(group)}">${esc(group)}</a>`)
      .join(""),
  );
  return products;
}

const budgetUrl = () =>
  document.querySelector(".catalog-hero") ? "index.html#presupuestos" : "#presupuestos";
const budgetLink = (href) =>
  `<a class="btn primary" href="${href}">Ver presupuestos${icon("arrow-up-right")}</a>`;

export function productCard(p, catalog = false) {
  const prices = (p.variantes || []).map(v => v.precio).filter(v => Number.isFinite(v) && v > 0);
  const price = prices.length ? `Desde ${money.format(Math.min(...prices))} MXN` : "Consultar precio";
  return `<article class="product-card" data-product="${esc(p.id)}">
    <div class="product-media"><span class="tag">${esc(tag(p))}</span>
      <img src="${localImage(p.imagen)}" alt="${esc(p.nombre)}" loading="lazy" decoding="async"></div>
    <div class="product-content"><h3>${esc(p.nombre)}</h3>
      <div class="price"><strong>${price}</strong></div>
      <div class="card-actions"><button type="button" class="btn secondary" data-details="${esc(p.id)}" aria-haspopup="dialog">Ver detalles técnicos${icon("arrow-up-right")}</button>
      ${catalog ? budgetLink("index.html#presupuestos") : ""}</div></div></article>`;
}

export function bindDetails(grid, products) {
  const show = (id) => {
    const p = products.find((item) => item.id === id);
    if (!p) return;
    const ficha = p.ficha_tecnica || {};
    const details = [["Usos", ficha.usos], ["Preparación de la superficie", ficha.preparacion],
      ["Tiempo de secado", ficha.tiempo_secado], ["Rendimiento", p.rendimiento]]
      .filter(([, value]) => value).map(([label, value]) => `<dt>${label}</dt><dd>${esc(value)}</dd>`).join("");
    const variants = (p.variantes || []).map(v => `<li>${esc(v.cantidad || "Presentación por confirmar")}${v.color ? " · " + esc(v.color) : ""} · IDH ${esc(v.idh)} · ${Number.isFinite(v.precio) && v.precio > 0 ? money.format(v.precio) + " MXN" : "Consultar precio"}</li>`).join("");
    const link = (url, label) => {
      try {
        const parsed = new URL(url);
        return parsed.protocol === "https:" ? `<p><a href="${esc(parsed.href)}" target="_blank" rel="noopener">${label} ${icon("arrow-up-right")}</a></p>` : "";
      } catch { return ""; }
    };
    openDialog(`<p class="eyebrow"><span></span>Ficha rápida · Fester</p><h2 id="dialog-title">${esc(p.nombre)}</h2>
      <div class="drawer-image"><img decoding="async" src="${localImage(p.imagen)}" alt="${esc(p.nombre)}"></div>
      <dl>${details}</dl>${variants ? `<h3>Presentaciones</h3><ul>${variants}</ul>` : ""}
      <p class="section-note">Precios de menudeo referenciales. Consulta precios de mayoreo en sucursal o por WhatsApp.</p>
      ${link(p.url_oficial, "Ficha oficial Fester")}${link(p.pdf_tecnico, "Ficha técnica PDF")}
      <a class="btn secondary" href="${esc(whatsappUrl("Hola IMPERTAP SANTANDER, me gustaría consultar precio de menudeo/mayoreo y disponibilidad del producto: " + p.nombre + "."))}" target="_blank" rel="noopener">Consultar por WhatsApp${icon("message-circle")}</a>
      ${budgetLink(budgetUrl())}`);

  };
  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-details]");
    if (button) show(button.dataset.details);
  });
  return show;
}
