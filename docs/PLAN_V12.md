# Plan v12 — Copy Exclusivo de María + Carrusel TikTok Fluido Sin Lag

## 1. Copy exclusivo de María (`src/lib/i18n.ts`)
- Eliminar toda mención a "pareja" / "couple-run project" en español e inglés.
- Mantener el foco 100 % en **María**: su selección de fórmulas capilares botánicas colombianas, prueba de texturas, verificación de lotes desde Palma de Mallorca y asesoría capilar 1 a 1.
- Cero menciones a la nacionalidad de María (solo se indica el origen colombiano de los productos).

## 2. Carrusel TikTok sin lag y con auto-reanudación fiable (`src/components/TikTokCarousel.tsx`)
- **Acumulador sub-píxel (`posRef`)** en `requestAnimationFrame`: evita que Safari iOS redondee incrementos `< 1 px` a `0` y genere tirones.
- **Reanudación garantizada:** añadir `onTouchCancel`, `onPointerCancel` y un listener en `window` (`touchstart` / `scroll` fuera del carrusel) para que, en cuanto el usuario toque o navegue por otra parte de la página, el autoplay se reanude de inmediato sin quedarse bloqueado.
- **Compositing GPU ligero** en el track horizontal para mantener fluidez en móvil.
