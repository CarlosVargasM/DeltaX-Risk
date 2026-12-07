# DeltaX-Risk
Inteligencia territorial para identificar, monitorear y predecir riesgos climáticos, sequías, inundaciones, incendios, deslizamientos y eventos extremos. Evalúa exposición agrícola, pérdidas económicas, población afectada y vulnerabilidad comunitaria.

## Aplicación

Ejecuta `python3 -m http.server 8150` en el repositorio y abre `http://localhost:8150`. Selecciona el país e importa un CSV UTF-8 con encabezados `territorio,amenaza,periodo,poblacion_expuesta,superficie_ha,valor_expuesto,probabilidad_pct,fuente`. Usa valor expuesto en moneda local y probabilidad del evento durante el período indicado. El procesamiento y la exportación son locales al navegador.
