import { $, escapeHTML as esc, icon, localImage, openDialog } from "./ui.js";

const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});
const groups = {
  Acrílico: "Acrílicos",
  Asfáltico: "Asfálticos",
  Prefabricado: "Prefabricados",
  Poliuretano: "Poliuretanos",
  Sellador: "Selladores y Complementos",
  Complemento: "Selladores y Complementos",
};
export const category = (product) => groups[product.tipo] || product.tipo || "Otros";
export const tag = (product) =>
  [product.etiqueta || product.tipo, product.durabilidad].filter(Boolean).join(" · ");
export function categories(products) {
  const used = products.map(category);
  return [...new Set([...Object.values(groups).filter((group) => used.includes(group)), ...used])];
}

export function prepareProducts(items) {
  const products = items
    .slice()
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
  return `<article class="product-card" data-product="${esc(p.id)}">
    <div class="product-media"><span class="tag">${esc(tag(p))}</span>
      <img src="${localImage(p.imagen)}" alt="${esc(p.nombre)}" loading="lazy" decoding="async"></div>
    <div class="product-content">${catalog ? '<p class="stock"><span></span> En existencia <small>· Demo</small></p>' : ""}
      <h3>${esc(p.nombre)}</h3>
      <div class="specs"><span>${icon("ruler")}${esc(p.rendimiento)}</span><span>${icon("package")}${esc(p.cantidad)}</span></div>
      <div class="price"><strong>${p.precio > 0 ? money.format(p.precio) : "Consultar precio"}</strong>
        ${p.precio > 0 ? `<small>MXN${p.unidad ? " / " + esc(p.unidad) : ""}</small>` : ""}</div>
      <div class="card-actions"><button type="button" class="btn secondary" data-details="${esc(p.id)}" aria-haspopup="dialog">Ver detalles técnicos${icon("arrow-up-right")}</button>
        ${catalog ? budgetLink("index.html#presupuestos") : ""}</div></div></article>`;
}

export function bindDetails(grid, products) {
  const show = (id) => {
    const p = products.find((item) => item.id === id);
    if (!p) return;
    const ficha = p.ficha_tecnica || {};
    openDialog(`<p class="eyebrow"><span></span>Ficha rápida · Fester</p><h2 id="dialog-title">${esc(p.nombre)}</h2>
      <div class="drawer-image"><img decoding="async" src="${localImage(p.imagen)}" alt="${esc(p.nombre)}"></div>
      <div class="drawer-spec">${icon("ruler")} ${esc(p.rendimiento)}${icon("package")} ${esc(p.cantidad)}</div>
      <dl><dt>Usos</dt><dd>${esc(ficha.usos)}</dd><dt>Preparación de la superficie</dt><dd>${esc(ficha.preparacion)}</dd>
        <dt>Tiempo de secado</dt><dd>${esc(ficha.tiempo_secado)}</dd></dl>
      <p class="section-note">${esc(ficha.nota_referencia)}</p>${budgetLink(budgetUrl())}`);
    $("#dialog-content a").addEventListener("click", () => $("#details-dialog").close());
  };
  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-details]");
    if (button) show(button.dataset.details);
  });
  return show;
}
