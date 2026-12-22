export const $ = (selector) => document.querySelector(selector);
export const params = new URLSearchParams(globalThis.location?.search);
export const number = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 });
export const escapeHTML = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );

export function safeLink(value) {
  try {
    const url = new URL(value || "#", globalThis.document?.baseURI || "https://localhost/");
    return ["http:", "https:"].includes(url.protocol) ? String(value || "#") : "#";
  } catch {
    return "#";
  }
}

export function localImage(value) {
  return escapeHTML(String(value || "").replace(/^\/?assets\//, "assets/"));
}

export const icon = (name, cls = "") =>
  `<span class="ico${cls ? " " + cls : ""}" aria-hidden="true" style="--icon:url('assets/lucide/${name}.svg')"></span>`;

export function openDialog(content) {
  $("#dialog-content").innerHTML = content;
  const dialog = $("#details-dialog");
  if (!dialog.open) dialog.showModal();
}

export function whatsappUrl(message) {
  return "https://wa.me/527712197654?text=" + encodeURIComponent(message);
}

export function whatsapp(title, message) {
  window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
}

export function initNavigation() {
  $("[data-copyright]").textContent = `© ${new Date().getFullYear()} IMPERTAP SANTANDER`;
  $("#open-menu").addEventListener("click", () => $("#mobile-menu").showModal());
  document.addEventListener("click", (event) => {
    const closer = event.target.closest("[data-close], .mobile-menu a");
    if (closer) closer.closest("dialog").close();
    if (event.target.matches("dialog")) event.target.close();
    const advice = event.target.closest("[data-advice]");
    if (advice) {
      const message = advice.closest(".volume")
        ? "Hola IMPERTAP SANTANDER, me interesa solicitar una cotización por volumen o precio de mayoreo en productos Fester para un proyecto."
        : "Hola IMPERTAP SANTANDER, quisiera asesoría técnica para mi proyecto de impermeabilización.";
      whatsapp("Asesoría técnica", message);
    }

  });
}
