# Efecto invernadero

Escena interactiva de [SimulaCiencia](https://simulaciencia.es) para 4.º de ESO (ampliación en Bachillerato).

- **La Tierra y el Sol**: el borde de la Tierra visto desde la órbita. La luz visible del Sol llega al suelo; el suelo emite infrarrojo y las moléculas de CO₂ y de vapor de agua lo absorben, vibran y lo vuelven a emitir en cualquier dirección. Un deslizador cambia el CO₂ del aire (con los ejemplos «Sin gases», 1750, hoy y el doble); una balanza compara la energía que entra y la que sale, y la temperatura sube o baja hasta el nuevo equilibrio. «Seguir un fotón» recorre su camino paso a paso. «Luz UV y ozono» enseña que el ozono es otro asunto.
- **El experimento del tubo**: un foco, un tubo de 1 m con el gas (N₂, O₂, aire, CO₂, vapor, metano u ozono) y un detector que mide qué parte de la luz llega, con luz infrarroja, visible o ultravioleta.

Los datos del mundo real están en un solo sitio, `js/fisica.js` (`DATOS`), con su fuente: 430 ppm de CO₂ en 2026 (NOAA, Mauna Loa), 280 ppm en 1750, 3 °C por duplicación del CO₂ y 1 W/m² de desequilibrio actual (IPCC AR6 y NASA CERES). Los porcentajes del tubo salen de un modelo de bandas anchas (Edwards) y son orientativos.

Parámetros de la dirección: `modo=tierra|tubo`, `co2=150…1000|sin`, `uv=1`, `modelo=0`, `foton=1`, `gas=n2|o2|aire|co2|vapor|metano|ozono`, `luz=ir|visible|uv`, `cantidad=0…1`, `pausa=1`, `retos=1`, `tema=…`.

Licencias: código MIT ([LICENSE](LICENSE)); contenido CC BY-SA 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
