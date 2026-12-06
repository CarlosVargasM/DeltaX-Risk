# Panel de matrices y trazabilidad

## Método reproducible

1. Define las etiquetas de una matriz rectangular con probabilidad en filas e impacto en columnas. Mantén una escala ordinal coherente con el contexto de evaluación.
2. Introduce puntajes enteros desde 1. El motor valida la forma, las etiquetas y los límites y selecciona la celda `matriz[probabilidad - 1][impacto - 1]`. La validación y copia cuestan O(filas × columnas). La consulta de una celda cuesta O(1).
3. Declara la procedencia del dato como real, estimado, proyectado o demo. Registra fuente, fecha ISO, método de valoración y confianza cuando estén disponibles. La confianza es texto declarado. Los valores ausentes se muestran como «Sin informar» y salen como `null` en JSON.
4. Descarga el JSON para reproducir el resultado con la misma matriz, entradas y versión de esquema. El panel no conserva evaluaciones en el navegador entre sesiones.

`risk_matrix.py` conserva el motor Python de la primera etapa. `panel/engine.mjs` es un motor independiente para el navegador que aplica la misma consulta y añade metadatos. Las suites usan los mismos vectores sintéticos en ambas implementaciones. Una etiqueta puede ser arbitraria y la matriz puede ser asimétrica. La consulta no impone monotonicidad ni genera una valoración cuantitativa. Las etiquetas que introduzca la persona usuaria se conservan en su idioma.

## Fuentes, licencias y alcance

- El IPCC AR6 distingue peligro, exposición y vulnerabilidad en el riesgo climático. Se consultó como contexto conceptual y no se incorporaron sus tablas, textos ni datos como insumos del motor. La matriz ilustrativa y los vectores de prueba se crearon en el repositorio. [IPCC AR6 WGII, glosario](https://www.ipcc.ch/report/ar6/wg2/chapter/annex-ii/)
- La interfaz usa módulos ECMAScript y descarga local con `Blob`. No carga paquetes, scripts, tipografías ni datos de terceros en ejecución. [Ecma TC39](https://tc39.es/ecma262/) · [File API, W3C](https://www.w3.org/TR/FileAPI/)
- GitHub Pages se plantea para servir la interfaz y el motor ECMAScript estáticos. El flujo usa acciones de GitHub referenciadas por SHA. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Acciones de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- El repositorio no declara licencia. No se incorporaron datasets ni activos de terceros con licencias de redistribución que gestionar. Playwright solo se emplea como herramienta de prueba, bajo Apache-2.0. [Licencia de Playwright Python](https://github.com/microsoft/playwright-python/blob/main/LICENSE)

El checkout no contiene observaciones, coordenadas ni registros del piloto de San Carlos Dos. La demo no emite resultados territoriales. Un caso real requiere fuentes autorizadas y criterios de valoración aprobados. Este incremento se limita a una matriz y una evaluación a la vez. No ofrece mapas, series, filtros territoriales, pronósticos ni decisiones automatizadas. Es una aplicación web adaptable, sin instalación PWA ni app nativa.

## Verificación

Versiones ejecutadas en Cloud DeltaX: Python 3.12.14, Node 24.22.3, Playwright 1.62.0 y Chromium 156.0.8078.79. Python y Node solo se necesitan para pruebas o desarrollo.

```sh
python3 -m unittest discover -v
node --test test_panel_engine.mjs
node --check panel/app.mjs
```

Con Playwright 1.62.0 y Chromium disponibles, inicia el servidor HTTP indicado en el README y ejecuta:

```sh
python3 tests/check_panel_browser.py --chromium /usr/bin/chromium
```

La prueba usa HTTP y Chromium reales con evaluaciones sintéticas. Comprueba el cálculo, el idioma, el cambio de tamaño, la procedencia, la validación, la descarga JSON y el ancho de la interfaz en escritorio, tableta y móvil. La captura en este directorio muestra únicamente la demo.
