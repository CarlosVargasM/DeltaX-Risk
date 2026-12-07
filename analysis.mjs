import { label, number } from './csv.mjs';

export function analyze(input) {
    const rows = input.map((row, i) => {
        const population = number(row, 'poblacion_expuesta', i, { integer: true });
        const area = number(row, 'superficie_ha', i);
        const value = number(row, 'valor_expuesto', i);
        const probability = number(row, 'probabilidad_pct', i, { max: 100 });
        return [label(row, 'territorio', i), label(row, 'amenaza', i), label(row, 'periodo', i),
            population, area, value, probability, value * probability / 100, label(row, 'fuente', i)];
    });
    return {
        columns: ['Territorio', 'Amenaza', 'Período', 'Población expuesta', 'Superficie (ha)', 'Valor expuesto',
            'Probabilidad (%)', 'Valor expuesto ponderado por probabilidad', 'Fuente'],
        rows, summary: rows.length + ' evaluaciones de exposición independientes',
    };
}
