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

// Número comercial con código de país, una vez confirmado por la sucursal.
const whatsappPhone = "";
export function whatsapp(title, message) {
  if (/^\d{10,15}$/.test(whatsappPhone)) {
    window.open(
      "https://wa.me/" + whatsappPhone + "?text=" + encodeURIComponent(message),
      "_blank",
      "noopener,noreferrer",
    );
    return;
  }
  openDialog(`<p class="eyebrow"><span></span>Vista previa de WhatsApp</p>
    <h2 id="dialog-title">${escapeHTML(title)}</h2>
    <p>El número comercial está pendiente de confirmar. Puedes revisar y copiar el mensaje.</p>
    <label class="field-label" for="preview-text">Mensaje preparado</label>
    <textarea id="preview-text" rows="10" readonly></textarea>
    <button type="button" class="btn primary" id="copy-message">Copiar mensaje</button>`);
  $("#preview-text").value = message;
  $("#copy-message").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(message);
      button.textContent = "Mensaje copiado";
    } catch {
      $("#preview-text").select();
      button.textContent = "Copia el texto seleccionado";
    }
  });
}

export function initNavigation() {
  $("[data-copyright]").textContent = `© ${new Date().getFullYear()} IMPERTAP SANTANDER`;
  $("#open-menu").addEventListener("click", () => $("#mobile-menu").showModal());
  document.addEventListener("click", (event) => {
    const closer = event.target.closest("[data-close], .mobile-menu a");
    if (closer) closer.closest("dialog").close();
    if (event.target.matches("dialog")) event.target.close();
    if (event.target.closest("[data-advice]"))
      whatsapp(
        "Asesoría técnica",
        "Hola, IMPERTAP SANTANDER. Quisiera asesoría técnica para mi proyecto de impermeabilización.",
      );
    if (event.target.closest("[data-privacy]"))
      openDialog(
        '<h2 id="dialog-title">Aviso de privacidad</h2><p>El aviso comercial está pendiente de incorporar. La información de este prototipo se procesa en tu navegador.</p>',
      );
  });
}
