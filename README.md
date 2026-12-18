# Climalab

Web para construir, leer e interpretar climogramas de España, pensada para la formación de futuros
maestros y maestras de Educación Primaria en España (asignatura *Fundamentos de Geografía e Historia
en Educación Primaria*). Versión 0.4 (prototipo).

**Pruébala:** https://goonies-ubu.github.io/climalab/

## Qué incluye
- **Inicio**: portada con presentación, autoría y cómo citar.
- **Aprende**: explicación animada del climograma en 8 pasos.
- **Práctica** en 5 modos: Construye, Lee, Compara, ¿Dónde estoy? y Mi localidad.
- Cálculo de meses secos (criterio de Gaussen), clasificación de Köppen según AEMET (2024) y
  tipos de clima de España, con la vegetación característica de cada uno.

Es una web estática (HTML + JavaScript, sin servidor). Para probarla en local, desde la raíz del
repositorio ejecuta `python -m http.server 8000` y abre http://localhost:8000 (con doble clic en
`index.html` no funciona porque el navegador bloquea la carga de los datos).

La dirección con `?estudio` al final es la edición usada en el estudio: oculta las estaciones
reservadas para las pruebas.

**Privacidad:** la web no envía nada a ningún servidor. Si se escribe un código de participante,
la actividad se guarda solo en el navegador y el propio alumno puede descargarla como CSV.

## Créditos
- **Autores:** Silvia Díaz-de la Fuente y José Manuel Galán.
- **Grupo de investigación:** GOONIES-UBU, Universidad de Burgos.

## Cómo citar
Díaz-de la Fuente, S. y Galán, J. M. (2026). *Climalab: climogramas de España* (versión 0.4)
[aplicación web]. https://goonies-ubu.github.io/climalab/

## Fuentes y atribuciones
- **Datos climáticos:** Agencia Estatal de Meteorología (AEMET), AEMET OpenData. Las medias
  mensuales 1991-2020 de las 65 estaciones las ha calculado el proyecto a partir de esos datos.
  La clasificación climática sigue a Chazarra et al. (2024), AEMET. AEMET permite la reproducción
  de sus datos citando la fuente.
- **Fotos de vegetación:** Wikimedia Commons. Cada foto conserva la licencia de su autor
  (CC BY 4.0, CC BY-SA 2.1 es, 3.0 o 4.0); el autor, la licencia y el enlace de cada una están en
  `datos/vegetacion.json` y en «Créditos de las fotos», al pie de la web.
- **Mapa:** [Leaflet](https://leafletjs.com/) 1.9.4 (licencia BSD-2, en `lib/leaflet/LICENSE`) y
  teselas de © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright).

## Licencia
- **Código** (HTML, CSS y JavaScript): licencia MIT, ver [`LICENSE`](LICENSE).
- **Textos, datos elaborados y demás materiales propios:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Las fotos, Leaflet, las teselas de OpenStreetMap y los datos de AEMET mantienen sus propias
  licencias y condiciones, indicadas arriba.
