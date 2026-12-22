import { loadJSON } from "./data-loader.js";
import { initCarousel } from "./carousel.js";
import { initBranches } from "./branches.js";
import { initBudget } from "./quoter.js";
import { bindDetails, prepareProducts, productCard } from "./products.js";
import { $, initNavigation, safeLink } from "./ui.js";
import { initGallery } from "./gallery.js";

function renderHero(hero) {
  $("[data-hero-eyebrow]").textContent = hero.eyebrow;
  $("#hero .hero-title-line").textContent = hero.titulo;
  $("#hero .hero-accent").textContent = hero.titulo_acento || "";
  $("#hero .lead").textContent = hero.descripcion;
  const cta = $("#hero .hero-actions a");
  cta.setAttribute("href", safeLink(hero.boton_link));
  cta.querySelector("[data-label]").textContent = hero.boton_titulo;
  initCarousel(hero.diapositivas || []);
}


initNavigation();
initBudget();
const [hero, branches, catalog, gallery] = await Promise.all(
  ["hero", "sucursales", "productos", "galeria"].map((name) => loadJSON(`./data/${name}.json`)),
);
renderHero(hero);
initBranches(branches.items);
const products = prepareProducts(catalog.items);
const featured = $(".quick-stack");
featured.innerHTML = products
  .filter((p) => p.destacado)
  .slice(0, 4)
  .map((p) => productCard(p))
  .join("");
bindDetails(featured, products);
initGallery(gallery.items);
const hash = location.hash.slice(1);
const aliases = { cotizador: "presupuestos", presupuesto: "presupuestos", destacados: "productos" };
if (hash) document.getElementById(aliases[hash] || hash)?.scrollIntoView({ behavior: "instant" });
