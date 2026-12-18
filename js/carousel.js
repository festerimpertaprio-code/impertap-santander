import { $, escapeHTML, localImage, safeLink } from "./ui.js";
export function initCarousel(items) {
  const visual = $(".data-dc-tpl");
  visual.innerHTML = items
    .map(
      (
        slide,
        index,
      ) => `<div class="dc-slide${index === 0 ? " is-active" : ""}" aria-hidden="${index !== 0}" ${index === 0 ? "" : "inert"}>
  <img src="${localImage(slide.imagen)}" alt="${escapeHTML(slide.alt)}" ${index === 0 ? 'fetchpriority="high"' : 'decoding="async"'}>
  <span class="dc-tag">${escapeHTML(slide.etiqueta)}</span>
  <div class="dc-caption">
    <div><strong>${escapeHTML(slide.titulo)}</strong><p>${escapeHTML(slide.descripcion)}</p></div>
    <a class="btn primary" href="${escapeHTML(safeLink(slide.boton_link))}" ${slide.sucursal ? `data-preview-branch="${escapeHTML(slide.sucursal)}"` : ""}>${escapeHTML(slide.boton_titulo)}</a>
  </div>
</div>`,
    )
    .join("");
  if (items.length < 2) return;
  const slides = [...visual.querySelectorAll(".dc-slide")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let timer;
  let visible = !("IntersectionObserver" in window);

  function schedule() {
    clearTimeout(timer);
    if (reduce.matches || document.hidden || !visible || visual.contains(document.activeElement)) return;
    timer = setTimeout(() => {
      const previous = slides[active];
      previous.classList.remove("is-active");
      previous.inert = true;
      previous.setAttribute("aria-hidden", "true");
      active = (active + 1) % slides.length;
      const next = slides[active];
      next.classList.add("is-active");
      next.inert = false;
      next.setAttribute("aria-hidden", "false");
      schedule();
    }, 6000);
  }
  visual.addEventListener("focusin", schedule);
  visual.addEventListener("focusout", () => requestAnimationFrame(schedule));
  reduce.addEventListener("change", schedule);
  document.addEventListener("visibilitychange", schedule);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(visual);
  }
  schedule();
}
