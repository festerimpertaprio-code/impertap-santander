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
  const mobile = window.matchMedia("(max-width: 700px)");
  const meta = section.querySelector(".branch-map-meta");
  const detail = (iconName, value, phone = false) => {
    if (!value) return null;
    const row = document.createElement("div");
    const symbol = document.createElement("span");
    symbol.className = `ico branch-meta-icon branch-meta-${iconName}`;
    symbol.setAttribute("aria-hidden", "true");
    row.append(symbol);
    const digits = String(value).replace(/[^0-9+]/g, "");
    const text = document.createElement(phone && /^\+?\d{7,15}$/.test(digits) ? "a" : "span");
    if (text.tagName === "A") text.href = `tel:${digits}`;
    text.textContent = value;
    row.append(text);
    return row;
  };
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
    meta.replaceChildren(...[
      detail("address", branch.direccion),
      detail("hours", branch.horario),
      detail("phone", branch.telefono, true),
    ].filter(Boolean));
    $(".map-pin").href = links[index].href;
    $(".map-pin").setAttribute("aria-label", "Abrir en Google Maps: " + branch.nombre);
  }
  links.forEach((link, i) => {
    link.addEventListener("pointerenter", () => {
      if (!mobile.matches) show(i);
    });
    link.addEventListener("focus", () => show(i));
    link.addEventListener("click", event => {
      if (mobile.matches) event.preventDefault();
      show(i);
    });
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
