const evidenceStatuses = new Set(["real", "estimated", "projected", "demo"]);

function optionalText(value, field) {
  if (value == null) {
    return null;
  }
  if (typeof value !== "string") {
    throw new TypeError(`El campo ${field} debe ser texto.`);
  }
  return value.trim() || null;
}

function optionalDate(value) {
  const date = optionalText(value, "date");
  if (date === null) {
    return null;
  }
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new RangeError("La fecha debe tener el formato AAAA-MM-DD.");
  }
  const instant = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(instant.getTime()) || instant.toISOString().slice(0, 10) !== date) {
    throw new RangeError("La fecha debe ser una fecha calendario válida.");
  }
  return date;
}

export class RiskMatrix {
  #levels;

  constructor(levels) {
    if (!Array.isArray(levels) || !Array.isArray(levels[0]) || levels[0].length === 0) {
      throw new TypeError("La matriz debe tener al menos una fila y una columna.");
    }
    const width = levels[0].length;
    this.#levels = Array.from(levels, (row) => {
      if (!Array.isArray(row) || row.length !== width) {
        throw new RangeError("Todas las filas deben tener la misma longitud.");
      }
      const cells = Array.from(row);
      if (cells.some((level) => typeof level !== "string" || !level.trim())) {
        throw new TypeError("Cada celda debe tener un nivel de riesgo no vacío.");
      }
      return cells;
    });
  }

  classify(probability, impact, evidence) {
    for (const [score, limit, name] of [
      [probability, this.#levels.length, "probabilidad"],
      [impact, this.#levels[0].length, "impacto"],
    ]) {
      if (!Number.isInteger(score) || score < 1 || score > limit) {
        throw new RangeError(`El puntaje de ${name} debe ser un entero entre 1 y ${limit}.`);
      }
    }
    const status = evidence?.status;
    if (!evidenceStatuses.has(status)) {
      throw new RangeError("Indica el estado del dato: real, estimated, projected o demo.");
    }
    return {
      level: this.#levels[probability - 1][impact - 1],
      probability,
      impact,
      evidence: {
        status,
        source: optionalText(evidence.source, "source"),
        date: optionalDate(evidence.date),
        method: optionalText(evidence.method, "method"),
        confidence: optionalText(evidence.confidence, "confidence"),
      },
    };
  }
}
