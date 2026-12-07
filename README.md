# DeltaX-Risk
Inteligencia territorial para identificar, monitorear y predecir riesgos climáticos, sequías, inundaciones, incendios, deslizamientos y eventos extremos. Evalúa exposición agrícola, pérdidas económicas, población afectada y vulnerabilidad comunitaria.

## Aplicación

Ejecuta `python3 -m http.server 8150` en el repositorio y abre `http://localhost:8150`. Selecciona el país e importa un CSV UTF-8 con encabezados `territorio,amenaza,periodo,poblacion_expuesta,superficie_ha,valor_expuesto,probabilidad_pct,fuente`. Usa valor expuesto en moneda local y probabilidad del evento durante el período indicado. El procesamiento y la exportación son locales al navegador.

## Análisis avanzado

Se calcula daño condicionado a la ocurrencia y su ponderación por una probabilidad aportada por el usuario, con escenarios mínimo, medio y máximo. No es una predicción calibrada ni un cálculo de pérdidas agregadas entre amenazas.

Disponible en la interfaz existente con exportación CSV. Pruebas controladas: `node --test tests/advanced-analysis.test.mjs`. Pendiente ejecutar pruebas, verificar la interfaz y validar con fuentes y registros reales. No se declara puesta en producción.
