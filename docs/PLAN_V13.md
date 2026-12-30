# Plan v13 — Reserva Online con María (Cal.com) + Botón Oficial de WhatsApp

> **Nota técnica:** El enlace facilitado (`https://cal.com/hair-co-nqbn0s`) pertenece a **Cal.com** (que devuelve `HTTP 200` sin bloqueo `X-Frame-Options`), lo que permite integrarlo dentro de nuestra propia web y detectar automáticamente cuando el cliente completa la reserva para devolverlo de forma sutil a la sección de María.

---

## 1. Bloque de Cierre en `/maria/` (`src/components/MariaPageView.tsx`)
- Añadir `id="reservar"` al bloque final antes del Footer.
- Título editorial: **"Reservar con María"** (ES) / **"Book with María"** (EN) + breve subtítulo de asesoría.
- Sustituir los botones actuales por **2 botones priorizados**:
  1. **Botón principal (prioridad visual, Ciruela `#5E1168`):** **`Reservar online`** → enlaza a la nueva página dedicada `/reservar/`.
  2. **Botón secundario (solo icono, limpio y sin texto):** **Logo oficial original de WhatsApp** (SVG oficial de WhatsApp, sin iconos genéricos de IA) con `aria-label="Consultar por WhatsApp"`, enlazando a:
     `https://wa.me/34656554489?text=Hola%20Mar%C3%ADa%2C%20%C2%BFqu%C3%A9%20tal%3F%20Vengo%20desde%20tu%20blog%20de%20la%20p%C3%A1gina%20web%20y%20tengo%20unas%20dudas%20que%20me%20gustar%C3%ADa%20preguntarte.%20Muchas%20gracias.`
     *(y versión traducida equivalente en inglés si el idioma activo es `EN`)*.
- **Memoria de reserva completada:** si el usuario regresa tras completar su cita en `/reservar/`, mostrar un aviso sutil y elegante justo encima de los dos botones confirmando que su reserva quedó registrada.

---

## 2. Nueva Página Dedicada `/reservar/` (`src/pages/reservar.astro` + `src/components/BookingView.tsx`)
- **Estructura completa de la web:** usa `Layout.astro` + `InfoPageShell` (mantiene exactamente el **Header** principal arriba y el **Footer** oficial + `LocaleBar` abajo).
- **Centro full responsive:**
  - Enlace discreto **`← Volver con María`** (`/maria/#reservar`).
  - Embed oficial de **Cal.com** (`https://cal.com/hair-co-nqbn0s`) adaptado a móvil, tablet y ordenador (`w-full`, altura fluida sin recortes ni scroll horizontal, tema claro coherente con Hair Co.).
- **Redirección sutil tras confirmar la cita:**
  - Escucha el evento oficial de Cal.com `bookingSuccessful` / `bookingSuccessfulV2` (vía SDK embed / `postMessage`).
  - En cuanto se completa la reserva:
    1. Guarda en `sessionStorage` (`hairco_booking_confirmed`) la memoria de que la cita fue reservada.
    2. Muestra una barra sutil debajo del calendario dejando **10–12 segundos** de cortesía para que el cliente vea la tarjeta de confirmación de Cal.com y pueda añadir la cita a su calendario (con opción de *"Volver ahora"* o cancelar la redirección automática si quiere quedarse mirando).
    3. Al cumplirse los segundos, redirige suavemente a **`/maria/#reservar`** justo donde estaban los dos botones.

---

## 3. Soporte Bilingüe ES / EN (`src/lib/i18n.ts`)
- Añadir todas las claves de traducción (`booking*`, mensaje prellenado de WhatsApp en ES/EN, título `"Reservar con María"` / `"Book with María"`, aviso sutil de reserva confirmada y retorno).
- Verificación final con `npm run build`, auditoría responsive en móvil (`375×812`), tablet (`768×1024`) y ordenador (`1280×800`), y `git push` a `main`.
