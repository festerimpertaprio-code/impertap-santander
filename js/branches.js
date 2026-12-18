import { $, escapeHTML as esc, icon, safeLink, params } from "./ui.js";

export function branchCard(branch) {
  return `<li>
    <a class="branch-link" href="${esc(safeLink(branch.maps_url))}" target="_blank" rel="noopener">
      <strong>${esc(branch.nombre)}</strong><span class="branch-address">${icon("map-pin-house")} ${esc(branch.direccion)}</span>
      <span>${icon("clock")} ${esc(branch.horario)}</span><span>${icon("phone")} ${esc(branch.telefono)}</span>
      ${icon("arrow-up-right", "branch-arrow")}</a></li>`;
}

export function initBranches(items) {
  const section = $("#ubicaciones");
  if (!items.length) {
    section.hidden = true;
    return;
  }
  const branches = items.slice().sort((a, b) => a.orden - b.orden);
  const list = $(".branch-list");
  list.innerHTML = branches.map(branchCard).join("");
  const links = [...list.querySelectorAll(".branch-link")];
  function show(index) {
    const branch = branches[index];
    links.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    const map = $("#branch-map-image");
    map.src = (branch.mapa_imagen || branch.imagen).replace(/^\/assets\//, "assets/");
    map.alt = (branch.mapa_imagen ? "Mapa ilustrado de " : "") + branch.nombre;
    $("#branch-map-name").textContent = branch.nombre;
    $(".map-pin").href = links[index].href;
    $(".map-pin").setAttribute("aria-label", "Abrir en Google Maps: " + branch.nombre);
  }
  links.forEach((link, i) => {
    for (const type of ["pointerenter", "focus", "click"]) link.addEventListener(type, () => show(i));
  });
  function showById(id) {
    show(
      Math.max(
        0,
        branches.findIndex((branch) => branch.id === id),
      ),
    );
  }
  document
    .querySelectorAll("[data-preview-branch]")
    .forEach((link) => link.addEventListener("click", () => showById(link.dataset.previewBranch)));
  showById(params.get("sucursal"));
}
