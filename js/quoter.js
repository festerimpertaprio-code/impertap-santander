import { $, icon, number, params, whatsapp } from "./ui.js";
// Tarifas por m² en MXN. Un precioM2Si numérico sustituye el ajuste global.
export const PRESUPUESTOS_CONFIG = {
  ajustePorMaterialPrevio: 45, // Provisional hasta que el cliente confirme el recargo.
  sistemas: [
    {
      nombre: "SISTEMA PREFABRICADO",
      nota: "Todos incluyen sellador Hidroprimer Plus WB, mano de obra y garantía por escrito.",
      productos: [
        {
          id: "pref-5",
          material: "FESTERMIP SBS FV 3.5 GRAVILLA ROJA",
          garantia: "5 AÑOS",
          precioM2No: 355,
          precioM2Si: null,
        },
        {
          id: "pref-10",
          material: "FESTERMIP 10 APP PS 4.0 GRAVILLA ROJA",
          garantia: "10 AÑOS",
          precioM2No: 590,
          precioM2Si: null,
        },
        {
          id: "pref-15",
          material: "FESTERMIP 15 APP PS 4.5 GRAVILLA ROJA",
          garantia: "15 AÑOS",
          precioM2No: 630,
          precioM2Si: null,
        },
      ],
    },
    {
      nombre: "SISTEMA ACRÍLICO",
      nota: "Todos incluyen Acriton Sellador, membrana reforzada y mano de obra.",
      productos: [
        { id: "acr-3", material: "FESTER A 3", garantia: "3 AÑOS", precioM2No: 295, precioM2Si: null },
        { id: "acr-5", material: "FESTER A 5", garantia: "5 AÑOS", precioM2No: 300, precioM2Si: null },
        { id: "acr-7", material: "FESTER A 7", garantia: "7 AÑOS", precioM2No: 325, precioM2Si: null },
      ],
    },
    {
      nombre: "ACRITON",
      nota: "",
      productos: [
        { id: "acriton-4", material: "ACRITON 4", garantia: "4 AÑOS", precioM2No: 350, precioM2Si: null },
        { id: "acriton-6", material: "ACRITON 6", garantia: "6 AÑOS", precioM2No: 395, precioM2Si: null },
        { id: "acriton-8", material: "ACRITON 8", garantia: "8 AÑOS", precioM2No: 445, precioM2Si: null },
        { id: "acriton-12", material: "ACRITON 12", garantia: "12 AÑOS", precioM2No: 560, precioM2Si: null },
      ],
    },
  ],
};
const budgetMoney = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
const budgetRows = PRESUPUESTOS_CONFIG.sistemas.flatMap((system) =>
  system.productos.map((product) => ({ ...product, system: system.nombre })),
);

function budgetTable(system, index) {
  return `<section class="budget-system" aria-labelledby="budget-system-${index}">
    <div class="budget-group">
<h3 id="budget-system-${index}">${system.nombre}</h3>
${system.nota ? `<p>${system.nota}</p>` : ""}
    </div>
    <table aria-labelledby="budget-system-${index}">
<thead><tr><th scope="col">Material</th><th scope="col">Garantía</th><th scope="col">Precio por m²</th><th scope="col">Total</th></tr></thead>
<tbody>${system.productos
    .map(
      (product) => `
  <tr data-budget-row="${product.id}">
    <td><label class="budget-material">
      <input type="radio" name="budget-product" value="${product.id}" aria-label="Elegir ${product.material}" disabled>
      <span>${product.material}</span>
    </label></td>
    <td>${product.garantia}</td>
    <td data-price>—</td>
    <td data-total>—</td>
  </tr>`,
    )
    .join("")}</tbody>
    </table>
  </section>`;
}

export function initBudget() {
  $(".budget-tables").innerHTML = PRESUPUESTOS_CONFIG.sistemas.map(budgetTable).join("");
  const root = $("#presupuestos");
  const area = $("#area");
  const status = $("#budget-status");
  const selection = $("#budget-selection");
  const send = $("#send-budget");
  const adjustment = $("#budget-adjustment");
  const presets = [...root.querySelectorAll("[data-area]")];
  const rows = budgetRows.map((product) => {
    const row = root.querySelector(`[data-budget-row="${product.id}"]`);
    return {
      product,
      row,
      choice: row.querySelector("input"),
      price: row.querySelector("[data-price]"),
      total: row.querySelector("[data-total]"),
    };
  });
  const priceFor = (product, condition) =>
    condition === "si"
      ? Number.isFinite(product.precioM2Si)
        ? product.precioM2Si
        : product.precioM2No + PRESUPUESTOS_CONFIG.ajustePorMaterialPrevio
      : product.precioM2No;

  function state() {
    const surface = area.validity.valid ? area.valueAsNumber : NaN;
    const condition = root.querySelector('[name="surface-condition"]:checked')?.value;
    const selected = rows.find((row) => row.choice.checked)?.product;
    return { surface, condition, selected, valid: surface > 0 && Boolean(condition) };
  }

  function update() {
    const { surface, condition, selected, valid } = state();
    for (const item of rows) {
      const price = priceFor(item.product, condition);
      item.choice.disabled = !valid;
      item.row.classList.toggle("is-selected", valid && item.choice.checked);
      item.price.textContent = condition ? budgetMoney.format(price) : "—";
      item.total.textContent = valid ? budgetMoney.format(surface * price) : "—";
    }
    for (const preset of presets)
      preset.setAttribute("aria-pressed", String(Number(preset.dataset.area) === surface));
    adjustment.hidden =
      condition !== "si" || !budgetRows.some((product) => !Number.isFinite(product.precioM2Si));
    status.textContent = valid
      ? `Estimación para ${number.format(surface)} m² · ${condition === "si" ? "Con material previo" : "Losa sin material previo"} · MXN`
      : "Indica un área válida y responde Sí o No para calcular los totales.";
    selection.textContent =
      valid && selected
        ? `${selected.material} · ${budgetMoney.format(surface * priceFor(selected, condition))} MXN`
        : "Elige un material en la tabla para preparar el presupuesto.";
    send.disabled = !valid || !selected;
  }

  area.addEventListener("input", update);
  root.addEventListener("change", update);
  for (const preset of presets)
    preset.addEventListener("click", () => {
      area.value = preset.dataset.area;
      update();
    });

  $("#compute-area").addEventListener("click", () => {
    const length = $("#length");
    const width = $("#width");
    const surface = length.valueAsNumber * width.valueAsNumber;
    const error = $("#dimensions-error");
    if (!length.validity.valid || !width.validity.valid || !(surface >= 0.01 && surface <= 10000000)) {
      error.textContent = "Ingresa dos medidas positivas que produzcan un área válida.";
      return;
    }
    error.textContent = "";
    area.value = String(Math.round(surface * 100) / 100);
    root.querySelector(".helper").open = false;
    update();
    area.focus();
  });

  send.addEventListener("click", () => {
    const { surface, condition, selected, valid } = state();
    if (!valid || !selected) return;
    const price = priceFor(selected, condition);
    const message = [
      "Hola, IMPERTAP SANTANDER. Quisiera validar este presupuesto.",
      "Sistema: " + selected.system,
      "Material: " + selected.material,
      "Garantía: " + selected.garantia,
      "Área: " + number.format(surface) + " m²",
      "Material impermeable previo: " + (condition === "si" ? "Sí" : "No"),
      "Precio por m²: " + budgetMoney.format(price) + " MXN",
      "Total estimado: " + budgetMoney.format(surface * price) + " MXN",
    ].join("\n");
    whatsapp("Presupuesto estimado", message);
  });

  if (params.has("area")) area.value = params.get("area");
  const initialCondition = params.get("superficie");
  if (initialCondition === "si" || initialCondition === "no") {
    root.querySelector(`[name="surface-condition"][value="${initialCondition}"]`).checked = true;
  }
  update();
}
