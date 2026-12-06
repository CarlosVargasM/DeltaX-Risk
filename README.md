# DeltaX-Risk
Inteligencia territorial para identificar, monitorear y predecir riesgos climáticos, sequías, inundaciones, incendios, deslizamientos y eventos extremos. Evalúa exposición agrícola, pérdidas económicas, población afectada y vulnerabilidad comunitaria.

## Clasificación inicial de riesgos

Con Python 3.9 o superior, configura una matriz rectangular. Las filas
representan la probabilidad y las columnas, el impacto. Cada eje usa puntajes
enteros consecutivos desde 1. El nivel devuelto es la etiqueta configurada
en la celda correspondiente.

```python
from risk_matrix import RiskMatrix

# Escala ilustrativa de tres puntajes por eje.
matrix = RiskMatrix([
    ["bajo",  "bajo",  "medio"],
    ["bajo",  "medio", "alto"],
    ["medio", "alto",  "crítico"],
])

print(matrix.classify(probability=2, impact=3))  # alto
```

Define las dimensiones y etiquetas según el criterio territorial o tipo de
amenaza. Por ejemplo, el impacto puede representar una valoración de la
exposición agrícola o de la población afectada. El módulo recibe los puntajes
ya valorados y devuelve el nivel. Una matriz vacía, irregular o con etiquetas
vacías, y los puntajes inválidos, generan `ValueError`.

Ejecuta las pruebas locales desde la raíz del repositorio.

```sh
python3 -m unittest discover -v
```

## Panel web de matrices

El panel adaptable ES/EN permite editar las etiquetas, cambiar el tamaño
hasta 10 × 10, clasificar una evaluación y descargar el resultado en JSON.
La exportación incluye la matriz exacta, los puntajes, el nivel, los metadatos
y la versión del esquema. El procesamiento es local al navegador. La sesión
se pierde al recargar, salvo la copia que el usuario haya exportado.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory panel
```

Abre `http://127.0.0.1:3000/` en el mismo equipo. En un entorno remoto
necesitas un enlace autenticado o un reenvío de puerto. El panel es una web
estática adaptable. GitHub Pages puede servir los archivos de `panel/` cuando
esté activado como destino de GitHub Actions en el repositorio. En el
navegador basta ECMAScript con módulos y las APIs web nativas. El servidor
Python anterior solo sirve archivos durante el desarrollo.

La tabla de demostración, su fuente y sus puntajes son sintéticos. Los
tipos real, estimado y proyectado describen la procedencia declarada de la
evaluación que introduce la persona usuaria. Consulta el
[diseño, las fuentes y la reproducción](docs/panel.md) y la
[captura de demostración](docs/panel-demo.png).
