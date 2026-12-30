# Plan v11 — Pulido Editorial de María, Retrato B&N con Logo en Color y Carrusel TikTok Táctil

## 1. Portada (`/`) — Mini sección limpia sin foto
- **Archivo:** [`src/components/MariaSection.tsx`](../src/components/MariaSection.tsx)
- Quitar la foto de María de la página principal para reducir carga visual y scroll.
- Mantener una mini sección editorial minimalista: eyebrow discreto, nombre grande (`María Luisa Rivadeneira`) en `Zodiak`, una frase breve y el botón **`Conóceme`** hacia `/maria/`.

## 2. Retrato B&N con logo en color integrado en la camiseta
- Generado con referencias reales (rostro de María + `public/images/logo-hairco-light.png`) para que toda la fotografía sea en blanco y negro natural y el pequeño logo de **Hair Co.** sobre el pecho aparezca integrado en el tejido en color.
- En `/maria/`, la foto entra suavemente (`opacity` + `scale(0.97) -> 1` en `750ms`, respetando `prefers-reduced-motion`).

## 3. Página dedicada `/maria/` estilo editorial Pull&Bear
- **Archivos:** [`src/components/MariaPageView.tsx`](../src/components/MariaPageView.tsx), [`src/lib/i18n.ts`](../src/lib/i18n.ts)
- Cero píldoras, cero iconos decorativos de IA, cero cajas numeradas (`01 / 02 / 03`).
- Texto unificado, cercano y fluido sobre **Quién es María**, su selección y prueba de fórmulas capilares botánicas colombianas, la preparación diaria en Palma de Mallorca y su asesoría 1 a 1 — **sin atribuirle nacionalidad colombiana**.
- Cierre con llamado a la acción limpio de **WhatsApp** y **Email**.

## 4. Carrusel TikTok táctil (swipe con el dedo) + Autoplay + Universal Links
- **Archivo:** [`src/components/TikTokCarousel.tsx`](../src/components/TikTokCarousel.tsx)
- Contenedor horizontal nativo táctil (`overflow-x-auto`) con bucle infinito bidireccional en `requestAnimationFrame`:
  - Avanza en autoplay suave cuando está libre.
  - Se pausa al instante al tocar, deslizar con el dedo o pasar el ratón, permitiendo retroceder o avanzar vídeo a vídeo, y reanuda suavemente al soltar.
- En dispositivos móviles (iOS/Android), los enlaces `https://www.tiktok.com/@hair.co38/video/<id>` navegan sin `target="_blank"` para activar el **Universal Link** directo hacia la app de TikTok instalada; en escritorio abren en pestaña nueva.
