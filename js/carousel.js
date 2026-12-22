import { $, escapeHTML, icon, localImage, safeLink } from "./ui.js";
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
  const controls = document.createElement("div");
  controls.className = "dc-controls";
  controls.hidden = items.length < 2;
  controls.innerHTML = `<button type="button" class="dc-control dc-prev" aria-label="Diapositiva anterior">${icon("chevron-down")}</button>
    <button type="button" class="dc-control dc-next" aria-label="Diapositiva siguiente">${icon("chevron-down")}</button>`;
  visual.append(controls);
  if (items.length < 2) return;
  const slides = [...visual.querySelectorAll(".dc-slide")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let timer;
  let visible = !("IntersectionObserver" in window);

  let transition = 0;
  let requested = 0;
  const hasSlideFocus = () => Boolean(document.activeElement?.closest(".dc-slide"));

  async function show(index, automatic = false) {
    const request = ++transition;
    requested = index;
    const image = slides[index].querySelector("img");
    if (image.dataset.src) {
      image.src = image.dataset.src;
      delete image.dataset.src;
      await image.decode().catch(() => {});
    }
    if (request !== transition) return false;
    if (automatic && (document.hidden || reduce.matches || !visible || hasSlideFocus())) {
      requested = active;
      return false;
    }
    const previous = slides[active];
    previous.classList.remove("is-active");
    previous.inert = true;
    previous.setAttribute("aria-hidden", "true");
    active = index;
    const next = slides[active];
    next.classList.add("is-active");
    next.inert = false;
    next.setAttribute("aria-hidden", "false");
    return true;
  }

  function schedule() {
    clearTimeout(timer);
    if (reduce.matches || document.hidden || !visible || hasSlideFocus()) return;
    timer = setTimeout(async () => {
      if (document.hidden || reduce.matches || !visible || hasSlideFocus()) return;
      if (await show((active + 1) % slides.length, true)) schedule();
    }, 6000);
  }

  controls.addEventListener("click", async event => {
    const button = event.target.closest("button");
    if (!button) return;
    clearTimeout(timer);
    const direction = button.classList.contains("dc-prev") ? -1 : 1;
    if (await show((requested + direction + slides.length) % slides.length)) schedule();
  });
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
