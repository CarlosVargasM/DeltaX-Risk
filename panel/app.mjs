import { RiskMatrix } from "./engine.mjs";

const copy = {
  es: {
    language: "Idioma", title: "Matriz de riesgos",
    intro: "Clasifica una evaluación mediante los puntajes de probabilidad e impacto.",
    matrix: "Configuración de la matriz", rows: "Filas de probabilidad",
    columns: "Columnas de impacto", resize: "Cambiar tamaño", loadDemo: "Cargar ejemplo",
    entry: "Evaluación", result: "Resultado", export: "Exportar evaluación JSON",
    probability: "Probabilidad", impact: "Impacto", status: "Tipo de dato declarado",
    source: "Fuente", date: "Fecha del dato", method: "Método de valoración",
    confidence: "Confianza declarada", calculate: "Clasificar",
    limits: "Limitaciones",
    limitation: "La matriz consulta una etiqueta configurada. La fuente, el método y la confianza son declaraciones sin verificación externa. El panel no calcula probabilidades, pérdidas ni proyecciones y sus resultados requieren revisión humana.",
    privacy: "Usa referencias públicas y evita datos personales o coordenadas sensibles. Los datos se procesan en este navegador.",
    absent: "Sin informar", waiting: "Evaluación pendiente", real: "Real",
    estimated: "Estimado", projected: "Proyectado", demo: "Demo · sintético",
    demoSource: "Ejemplo local de DeltaX", demoMethod: "Puntajes ordinales ilustrativos",
    invalid: "Revisa los niveles de la matriz, los puntajes y la fecha.",
    low: "Bajo", medium: "Medio", high: "Alto", critical: "Crítico",
    cell: (row, column) => `Nivel para probabilidad ${row} e impacto ${column}`,
  },
  en: {
    language: "Language", title: "Risk matrix",
    intro: "Classify an assessment using its likelihood and impact scores.",
    matrix: "Matrix configuration", rows: "Likelihood rows",
    columns: "Impact columns", resize: "Resize matrix", loadDemo: "Load example",
    entry: "Assessment", result: "Result", export: "Export assessment JSON",
    probability: "Likelihood", impact: "Impact", status: "Declared data type",
    source: "Source", date: "Data date", method: "Assessment method",
    confidence: "Declared confidence", calculate: "Classify",
    limits: "Limitations",
    limitation: "The matrix looks up a configured label. Source, method and confidence are declarations without external verification. The panel does not calculate probabilities, losses or projections, and results require human review.",
    privacy: "Use public references and avoid personal data or sensitive coordinates. Data is processed in this browser.",
    absent: "Unreported", waiting: "Assessment pending", real: "Real",
    estimated: "Estimated", projected: "Projected", demo: "Demo · synthetic",
    demoSource: "Local DeltaX example", demoMethod: "Illustrative ordinal scores",
    invalid: "Check the matrix labels, scores and date.",
    low: "Low", medium: "Medium", high: "High", critical: "Critical",
    cell: (row, column) => `Level for likelihood ${row} and impact ${column}`,
  },
};

const byId = (id) => document.getElementById(id);
const statuses = ["demo", "real", "estimated", "projected"];
const metadataFields = ["source", "date", "method", "confidence"];
const table = byId("table");
const form = byId("assessment");
let language = "es";
let demoLoaded = false;
let assessment;
let dimensions;
let previousStatus = "demo";

function matrixValues() {
  return Array.from(table.tBodies[0]?.rows ?? [], (row) =>
    Array.from(row.querySelectorAll("input"), (input) => input.value));
}

function drawMatrix(levels) {
  const rows = levels.length;
  const columns = levels[0].length;
  dimensions = [rows, columns];
  table.style.minWidth = `${columns * 5 + 2.2}rem`;
  table.replaceChildren();
  const header = table.createTHead().insertRow();
  header.append(document.createElement("th"));
  for (let column = 1; column <= columns; column += 1) {
    const heading = document.createElement("th");
    heading.scope = "col";
    heading.textContent = column;
    header.append(heading);
  }
  const body = table.createTBody();
  levels.forEach((levelsInRow, row) => {
    const tr = body.insertRow();
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = row + 1;
    tr.append(heading);
    levelsInRow.forEach((level, column) => {
      const input = document.createElement("input");
      input.required = true;
      input.maxLength = 80;
      input.value = level;
      input.setAttribute("aria-label", copy[language].cell(row + 1, column + 1));
      tr.insertCell().append(input);
    });
  });
  byId("probability").max = rows;
  byId("impact").max = columns;
}

function renderResult() {
  const strings = copy[language];
  const result = assessment?.result;
  byId("level").textContent = result?.level ?? "—";
  byId("pair").textContent = result
    ? `${strings.probability} ${result.probability} · ${strings.impact} ${result.impact}`
    : strings.waiting;
  byId("status-display").textContent = result ? strings[result.evidence.status] : "";
  byId("status-display").toggleAttribute("data-demo", result?.evidence.status === "demo");
  byId("export").disabled = !result;
  table.querySelector("[data-selected]")?.removeAttribute("data-selected");
  if (result) {
    table.tBodies[0].rows[result.probability - 1].cells[result.impact]
      .querySelector("input").setAttribute("data-selected", "");
  }
  byId("trace").replaceChildren(...metadataFields.map((key) => {
    const row = document.createElement("div");
    const label = document.createElement("dt");
    const value = document.createElement("dd");
    label.textContent = strings[key];
    value.textContent = result?.evidence[key] ?? strings.absent;
    row.append(label, value);
    return row;
  }));
}

function calculate() {
  const levels = matrixValues();
  const metadata = Object.fromEntries(["status", ...metadataFields].map((key) => [key, byId(key).value]));
  try {
    const matrix = new RiskMatrix(levels);
    const result = matrix.classify(byId("probability").valueAsNumber, byId("impact").valueAsNumber, metadata);
    assessment = { schemaVersion: 1, matrix: levels, result };
    byId("error").hidden = true;
  } catch (error) {
    if (!(error instanceof RangeError || error instanceof TypeError)) throw error;
    assessment = undefined;
    byId("error").textContent = copy[language].invalid;
    byId("error").hidden = false;
  }
  renderResult();
}

function loadDemo() {
  const strings = copy[language];
  drawMatrix([
    [strings.low, strings.low, strings.medium],
    [strings.low, strings.medium, strings.high],
    [strings.medium, strings.high, strings.critical],
  ]);
  byId("rows").value = byId("columns").value = 3;
  byId("probability").value = 2;
  byId("impact").value = 3;
  byId("status").value = previousStatus = "demo";
  byId("source").value = strings.demoSource;
  byId("method").value = strings.demoMethod;
  byId("date").value = byId("confidence").value = "";
  demoLoaded = true;
  calculate();
}

function translate() {
  document.documentElement.lang = language;
  const strings = copy[language];
  document.querySelectorAll("[data-t]").forEach((element) => {
    element.textContent = strings[element.dataset.t];
  });
  const selected = byId("status").value || "demo";
  byId("status").replaceChildren(...statuses.map((status) => new Option(strings[status], status)));
  byId("status").value = selected;
  if (demoLoaded) {
    loadDemo();
  } else if (dimensions) {
    drawMatrix(matrixValues());
    byId("error").textContent = strings.invalid;
    renderResult();
  }
}

function invalidate() {
  demoLoaded = false;
  assessment = undefined;
  byId("error").hidden = true;
  renderResult();
}

form.addEventListener("input", (event) => {
  if (event.target.id === "status") {
    const nextStatus = byId("status").value;
    if (previousStatus === "demo" || nextStatus === "demo") {
      byId("probability").value = byId("impact").value = "";
      metadataFields.forEach((key) => { byId(key).value = ""; });
    }
    previousStatus = nextStatus;
  }
  invalidate();
});
byId("resize").addEventListener("click", () => {
  const inputs = [byId("rows"), byId("columns")];
  if (!inputs.every((input) => input.reportValidity())) return;
  const [rows, columns] = inputs.map((input) => input.valueAsNumber);
  const previous = matrixValues();
  drawMatrix(Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => previous[row]?.[column] ?? "")));
  invalidate();
});
byId("demo").addEventListener("click", loadDemo);
byId("language").addEventListener("change", (event) => {
  language = event.target.value;
  translate();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (byId("rows").valueAsNumber !== dimensions[0] || byId("columns").valueAsNumber !== dimensions[1]) {
    byId("error").textContent = copy[language].resize;
    byId("error").hidden = false;
    return;
  }
  calculate();
});
byId("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(assessment, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "deltax-risk-assessment.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

translate();
loadDemo();
