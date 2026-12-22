import { $, escapeHTML as esc, icon, localImage } from "./ui.js";

const categories = ["Trabajos prefabricados", "Trabajos de acrílico", "Otros"];

export function initGallery(items) {
  const section = $("#galeria");
  const grid = section.querySelector(".gallery-grid");
  const groups = categories.map(category => {
    const photos = items
      .filter(item => item.activo !== false && item.categoria === category)
      .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
    const covers = photos.filter(photo => photo.portada === true);
    return { category, photos, cover: covers.length === 1 ? covers[0] : photos[0] };
  }).filter(group => group.photos.length);

  section.hidden = groups.length === 0;
  grid.innerHTML = groups.map((group, index) => {
    const photo = group.cover;
    return `<li class="gallery-card">
      <button class="gallery-tile" type="button" data-gallery-open="${index}" aria-label="${esc(group.category)} ${esc(photo.titulo)}. Ampliar fotografía" aria-haspopup="dialog">
        <span class="gallery-picture"><img src="${localImage(photo.imagen)}" alt="${esc(photo.alt)}" loading="lazy" decoding="async"></span>
        <span class="gallery-caption"><span class="gallery-caption-text"><span class="gallery-category">${esc(group.category)}</span>
          <strong>${esc(photo.titulo)}</strong></span><span class="gallery-expand" aria-hidden="true">${icon("arrow-up-right")}</span></span>
      </button></li>`;
  }).join("");

  const dialog = section.querySelector(".gallery-dialog");
  const photo = dialog.querySelector(".gallery-full-image");
  const previous = dialog.querySelector('[data-gallery-view="prev"]');
  const next = dialog.querySelector('[data-gallery-view="next"]');
  const position = dialog.querySelector(".gallery-position");
  let group;
  let current = 0;
  let opener;

  function show(index) {
    const project = group.photos[index];
    if (!project) return;
    current = index;
    photo.src = project.imagen.replace(/^\/assets\//, "assets/");
    photo.alt = project.alt;
    dialog.querySelector("#gallery-dialog-title").textContent = project.titulo;
    dialog.querySelector(".gallery-dialog-category").textContent = group.category;
    position.textContent = `${index + 1} / ${group.photos.length}`;
    previous.setAttribute("aria-disabled", String(index === 0));
    next.setAttribute("aria-disabled", String(index === group.photos.length - 1));
  }

  grid.addEventListener("click", event => {
    const tile = event.target.closest("[data-gallery-open]");
    if (!tile) return;
    opener = tile;
    group = groups[Number(tile.dataset.galleryOpen)];
    show(group.photos.indexOf(group.cover));
    dialog.showModal();
  });
  previous.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));
  dialog.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(current + (event.key === "ArrowLeft" ? -1 : 1));
  });
  dialog.addEventListener("close", () => opener?.focus());
}
