import { $, escapeHTML, localImage, safeLink } from "./ui.js";
export function slideMarkup(slide, index) {
  const first = index === 0;
  return `<div class="dc-slide${first ? " is-active" : ""}" aria-hidden="${!first}"${first ? "" : " inert"}>
    <img ${first ? 'loading="eager" fetchpriority="high" src' : 'loading="lazy" decoding="async" data-src'}="${localImage(slide.imagen)}" alt="${escapeHTML(slide.alt || slide.titulo)}">
    <span class="dc-tag">${escapeHTML(slide.etiqueta)}</span>
    <div class="dc-caption"><div><strong>${escapeHTML(slide.titulo)}</strong><p>${escapeHTML(slide.descripcion)}</p></div>
      <a class="btn primary" href="${escapeHTML(safeLink(slide.boton_link))}"${slide.sucursal ? ` data-preview-branch="${escapeHTML(slide.sucursal)}"` : ""}>${escapeHTML(slide.boton_titulo)}</a>
    </div></div>`;
}

export function initCarousel(items) {
  const visual = $(".data-dc-tpl");
  const template = document.createElement("template");
  template.innerHTML = items.map(slideMarkup).join("");
  // Conserva la imagen LCP que el navegador ya empezó a pintar desde el HTML.
  const first = template.content.firstElementChild;
  const initialImage = visual.querySelector("img[srcset]");
  const updatedImage = first?.querySelector("img");
  if (initialImage && updatedImage?.getAttribute("src") === initialImage.getAttribute("src")) {
    updatedImage.srcset = initialImage.srcset;
    updatedImage.sizes = initialImage.sizes;
  }
  if (first && first.isEqualNode(visual.firstElementChild)) {
    first.remove();
    visual.append(template.content);
  } else {
    visual.replaceChildren(template.content);
  }
  if (items.length < 2) return;
  const slides = [...visual.querySelectorAll(".dc-slide")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let timer;
  let visible = !("IntersectionObserver" in window);

  function schedule() {
    clearTimeout(timer);
    if (reduce.matches || document.hidden || !visible || visual.contains(document.activeElement)) return;
    timer = setTimeout(async () => {
      const nextIndex = (active + 1) % slides.length;
      const image = slides[nextIndex].querySelector("img");
      if (image.dataset.src) {
        image.src = image.dataset.src;
        delete image.dataset.src;
        await image.decode().catch(() => {});
      }
      if (document.hidden || reduce.matches || !visible || visual.contains(document.activeElement)) return;
      const previous = slides[active];
      previous.classList.remove("is-active");
      previous.inert = true;
      previous.setAttribute("aria-hidden", "true");
      active = nextIndex;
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
