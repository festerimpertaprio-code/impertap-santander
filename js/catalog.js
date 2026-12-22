import { loadJSON } from "./data-loader.js";
import { $, params, icon, escapeHTML as esc, initNavigation } from "./ui.js";
import { bindDetails, category, categories, prepareProducts, productCard, tag } from "./products.js";

const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
initNavigation();
const products = prepareProducts((await loadJSON("./data/productos.json")).items);
const filters = ["Todos", ...categories(products)];
let active = filters.includes(params.get("categoria")) ? params.get("categoria") : "Todos";
const grid = $("#catalog-grid");
const search = $("#search");
const more = $("#load-more");
const pageSize = 24;
let shown = pageSize;
$(".pills").innerHTML = filters
  .map((name) => `<button class="pill" type="button" data-filter="${esc(name)}">${esc(name)}</button>`)
  .join("");
function render() {
  const terms = normalize(search.value.trim()).split(/\s+/);
  const matches = products.filter((p) => {
    const text = normalize([p.nombre, tag(p), p.ficha_tecnica?.usos, category(p), (p.variantes || []).map(v => v.cantidad + " " + v.color).join(" ")].join(" "));
    return (active === "Todos" || active === category(p)) && terms.every((term) => text.includes(term));
  });
  $("#result-count").textContent = matches.length + (matches.length === 1 ? " producto" : " productos");
  document
    .querySelectorAll("[data-filter]")
    .forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === active)));
  grid.innerHTML = matches.length
    ? matches.slice(0, shown).map((p) => productCard(p, true)).join("")
    : `<div class="catalog-empty">${icon("search")}<h3>Sin coincidencias</h3><p>Prueba otro término o restablece los filtros.</p><button class="btn secondary" id="reset-filters">Restablecer filtros</button></div>`;
  more.hidden = shown >= matches.length;
}
$(".pills").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (button) {
    active = button.dataset.filter;
    shown = pageSize;
    render();
  }
});
search.addEventListener("input", () => { shown = pageSize; render(); });
more.addEventListener("click", () => {
  const previousCount = shown;
  shown += pageSize;
  render();
  if (more.hidden) grid.querySelectorAll("[data-details]")[previousCount]?.focus();
});
grid.addEventListener("click", (event) => {
  if (!event.target.closest("#reset-filters")) return;
  active = "Todos";
  shown = pageSize;
  search.value = "";
  render();
  search.focus();
});
render();
bindDetails(grid, products)(params.get("ficha"));
