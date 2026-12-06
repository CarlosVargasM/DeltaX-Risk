import assert from "node:assert/strict";
import test from "node:test";

import { RiskMatrix } from "./panel/engine.mjs";

const demoEvidence = { status: "demo" };

test("clasifica todas las celdas del caso rectangular de Python", () => {
  const matrix = new RiskMatrix([
    ["bajo", "medio", "alto"],
    ["medio", "alto", "crítico"],
  ]);
  for (const [probability, impact, expected] of [
    [1, 1, "bajo"], [1, 2, "medio"], [1, 3, "alto"],
    [2, 1, "medio"], [2, 2, "alto"], [2, 3, "crítico"],
  ]) {
    assert.equal(matrix.classify(probability, impact, demoEvidence).level, expected);
  }
});

test("conserva una copia de las etiquetas configuradas", () => {
  const levels = [["prioridad local"]];
  const matrix = new RiskMatrix(levels);
  levels[0][0] = "otro nivel";
  assert.equal(matrix.classify(1, 1, demoEvidence).level, "prioridad local");
});

test("rechaza formas irregulares y etiquetas inválidas", () => {
  for (const levels of [[], [[]], [["bajo"], ["medio", "alto"]],
    [[" "]], [[1]], ["bajo"], "bajo", [Array(1)]]) {
    assert.throws(() => new RiskMatrix(levels));
  }
});

test("valida los puntajes por eje", () => {
  const matrix = new RiskMatrix([["bajo", "alto"]]);
  for (const probability of [0, 2, -1, 1.5, NaN]) {
    assert.throws(() => matrix.classify(probability, 1, demoEvidence), /probabilidad/);
  }
  for (const impact of [0, 3, true, "2"]) {
    assert.throws(() => matrix.classify(1, impact, demoEvidence), /impacto/);
  }
});

test("conserva el estado explícito y los metadatos de cada escenario", () => {
  const matrix = new RiskMatrix([["bajo"]]);
  for (const status of ["real", "estimated", "projected", "demo"]) {
    const evidence = {
      status,
      source: "Caso sintético",
      date: "2024-02-29",
      method: "Prueba automatizada",
      confidence: "Declaración de prueba",
    };
    assert.deepEqual(matrix.classify(1, 1, evidence), {
      level: "bajo", probability: 1, impact: 1, evidence,
    });
  }
});

test("registra metadatos ausentes y rechaza estados, fechas y tipos inválidos", () => {
  const matrix = new RiskMatrix([["bajo"]]);
  assert.deepEqual(matrix.classify(1, 1, { ...demoEvidence, source: " " }).evidence, {
    status: "demo", source: null, date: null, method: null, confidence: null,
  });
  assert.throws(() => matrix.classify(1, 1), /estado/);
  assert.throws(() => matrix.classify(1, 1, { status: "unknown" }), /estado/);
  assert.throws(() => matrix.classify(1, 1, { ...demoEvidence, source: 1 }), /texto/);
  for (const date of ["2025-02-29", "2025-01-32", "0000-01-01", "01-01-2025"]) {
    assert.throws(() => matrix.classify(1, 1, { ...demoEvidence, date }), /fecha/);
  }
});
