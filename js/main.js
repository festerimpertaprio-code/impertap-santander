import { loadJSON } from "./data-loader.js";
import { initCarousel } from "./carousel.js";
import { initBranches } from "./branches.js";
import { initBudget } from "./quoter.js";
import { bindDetails, prepareProducts, productCard } from "./products.js";
import { $, icon, initNavigation, localImage, escapeHTML as esc, safeLink } from "./ui.js";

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

function initGallery(items) {
  const section = $("#galeria");
  section.hidden = !items.length;
  const grid = $(".gallery-grid");
  grid.innerHTML = items
    .map(
      (project, index) => `<li class="gallery-card">
    <button class="gallery-tile" type="button" data-gallery-open="${index}" aria-label="${esc(project.subtitulo)} ${esc(project.titulo)}. Ampliar fotografía" aria-haspopup="dialog">
      <span class="gallery-picture"><img src="${localImage(project.imagen)}" alt="${esc(project.alt || project.titulo)}" loading="lazy" decoding="async"></span>
      <span class="gallery-caption"><span class="gallery-caption-text"><span class="gallery-category">${esc(project.subtitulo)}</span>
        <strong>${esc(project.titulo)}</strong></span><span class="gallery-expand" aria-hidden="true">${icon("arrow-up-right")}</span></span>
    </button></li>`,
    )
    .join("");
  const dialog = $(".gallery-dialog");
  const photo = $(".gallery-full-image");
  const previous = $("[data-gallery-view=prev]");
  const next = $("[data-gallery-view=next]");
  $(".gallery-dialog-navigation").hidden = items.length < 2;
  let current = 0;
  function show(index) {
    const project = items[index];
    if (!project) return;
    current = index;
    photo.src = project.imagen.replace(/^\/assets\//, "assets/");
    photo.alt = project.alt || project.titulo;
    $("#gallery-dialog-title").textContent = project.titulo;
    $(".gallery-dialog-category").textContent = project.subtitulo + " · Imagen ilustrativa";
    $(".gallery-position").textContent = `${index + 1} / ${items.length}`;
    previous.setAttribute("aria-disabled", String(index === 0));
    next.setAttribute("aria-disabled", String(index === items.length - 1));
  }
  grid.addEventListener("click", (event) => {
    const tile = event.target.closest("[data-gallery-open]");
    if (!tile) return;
    show(Number(tile.dataset.galleryOpen));
    dialog.showModal();
  });
  previous.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));
  dialog.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    show(current + (event.key === "ArrowLeft" ? -1 : 1));
  });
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
