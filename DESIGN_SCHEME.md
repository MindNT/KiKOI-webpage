# KiKOI — Esquema de Diseño y Plan de Rediseño

## 0. Objetivo
Rediseñar la app para que se vea **limpia, moderna y que los productos luzcan**, incluyendo espacio para flyers/promociones, siguiendo los tokens de `AGENTS.MD`.

## 1. Tokens (fuente de verdad)
* Definidos en `tailwind.config.js` y `src/index.css` (variables CSS).
* Primitivas en `src/ui/` (Button, Card, Input, Badge, BottomSheet).
* Regla: no hardcodear colores fuera de la paleta `kikoi-*`.

## 2. Mapeo de migración (legacy → nuevo)
| Legacy | Nuevo token |
|---|---|
| `#E36414` / legacy cálido | `#006675` / `kikoi-primary` |
| `#CE5C28` | `#006675` / `kikoi-primary` |
| `#3E2723` / legacy oscuro | `#1D1D1F` / `kikoi-carbon` (texto) |
| `#2C2C2C` / `brand-dark` | `#1D1D1F` / `kikoi-carbon` |
| `#B8860B` / `brand-gold` | `#006675` / `kikoi-teal` |
| `#F5F5F5` / `brand-light` | `#F5F5F7` / `kikoi-surface` |
| `Inter` only | `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", Inter` |

## 3. Estructura de pantallas (mobile-first, max-width 480px)
1. **Welcome** (`/`) — logo + copy + phone input (h54) + CTA full-width azul.
2. **Menu** (`/menu`) — sticky glass header (saludo + estado tienda + carrito pill) + search + category pills + grid 2 cols de ProductCard + footer.
3. **Galería** — grid de imágenes/flyers (espacio para flyers promocionales).
4. **Promociones/Eventos** — carrusel de flyers + lista de promos.
5. **Wallet** — saldo/puntos + historial.
6. **OrderReady** — confirmación + timer.

## 4. Componentes a rediseñar (prioridad)
- [ ] `utils/PrimaryButton.js` → usar `ui/Button` (variant primary, size full).
- [ ] `utils/PhoneInput.js` → usar `ui/Input` (type tel, height 54).
- [ ] `components/pc/ProductCardMenu.js` → Card con radius 20, imagen 1:1/4:3, precio tabular, botón + circular azul, Badge teal para destacados.
- [ ] `components/pc/ModalVariants.js` → BottomSheet (ui/BottomSheet), pills teal activo.
- [ ] `components/pc/Navbar.js` → glassmorphism sticky.
- [ ] `components/pc/CarouselTag.js` → pills: activo teal, inactivo surface.
- [ ] Skeleton screens para imágenes (reemplazar spinners).
- [ ] Toasts con color azul KiKOI.

## 5. Microinteracciones
* Botones: `transform: scale(0.97)` + `150ms cubic-bezier(0.2,0,0,1)`.
* Cards: fade-in + translateY(15px→0).
* BottomSheet: slide-up 300ms.

## 6. Imágenes y Flyers
* Formato `.webp`, fondo limpio/iluminación cálida.
* Flyers: contenedor con aspect ratio 16:9 o 4:3, radius 20px, sombra card.
* Skeleton mientras cargan.

## 7. Checklist de accesibilidad
* Texto blanco sobre azul: font-weight ≥ 600.
* Contraste mínimo AA.
* `type="tel"` para teléfono.
* Focus visible (ring teal).

## 8. Próximos pasos
1. Migrar `tailwind.config.js` (hecho) y `index.css` (hecho).
2. Reemplazar hardcoded colors en componentes por tokens.
3. Adoptar `src/ui/*` en páginas.
4. Agregar flyers en Galería/Promociones.
5. QA mobile (375–430px) + desktop centrado.
