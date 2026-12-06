# Agents.md — Guía de Diseño UI/UX y Arquitectura Frontend para KiKOI Coffee

## 1. Visión del Producto y Filosofía de Diseño
**KiKOI Coffee** es una plataforma de pedidos digitales ultrarrápidos para cafetería de especialidad, postres y el producto insignia **Sándwich Kiiro**.

La interfaz debe reflejar una estética limpia, minimalista y táctil inspirada en las guías de diseño de **Apple (Human Interface Guidelines)**:

* **Claridad:** El contenido (fotografía de producto y flujo de compra) es el protagonista. Eliminación de ruido visual.
* **Deferencia:** La interfaz ayuda al usuario a entender e interactuar con el menú sin competir con él.
* **Profundidad:** Uso sutil de capas, desenfoques (*glassmorphism*), sombras suaves y transiciones fluidas para comunicar jerarquía.
* **Velocidad:** Flujo de conversión sin fricciones (*"Ordena más rápido tu café favorito"*), optimizado para dispositivos móviles (*Mobile-First*).

---

## 2. Sistema de Diseño (Design Tokens)

### 2.1 Paleta de Colores
La identidad visual equilibra la calidez energética del café y los postres con la sofisticación y limpieza tecnológica:

* **Color Primario (Acento Principal / Acción):** `#006675` (Azul KiKOI)
  * *Uso:* Botones de acción principal (CTA: "Comenzar", "Agregar al pedido", "Pagar"), estados activos, indicadores de progreso y etiquetas de productos destacados.
* **Único color de acento:** `#006675` (Azul KiKOI)
  * *Uso:* Encabezados secundarios, insignias, personalización, enlaces, estados y CTA. No se usa ningún otro color de acento.
* **Superficies y Fondos (Estilo Apple Light Mode):**
  * **Fondo Principal:** `#FFFFFF` (Blanco Puro) para máxima limpieza y legibilidad.
  * **Fondo Secundario / Tarjetas:** `#F5F5F7` (Gris Neutro Suave tipo Apple) para contenedores de productos, inputs de formulario y agrupaciones.
  * **Superficie Translúcida (Navbar / Modales):** `rgba(255, 255, 255, 0.85)` con `backdrop-filter: blur(20px)`.
* **Tipografía y Contraste:**
  * **Texto sobre Fondos Claros:** `#1D1D1F` (Negro Carbón Suave) para títulos y `#6E6E73` (Gris Medio) para descripciones.
  * **Texto sobre Acentos (`#006675`):** `#FFFFFF` (Blanco Puro). *Nota de accesibilidad:* Asegurar peso tipográfico `SemiBold` (600) cuando se use texto blanco sobre `#006675` para garantizar legibilidad óptima.

### 2.2 Tipografía
* **Familia Tipográfica:** Sistema nativo de Apple (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", sans-serif`).
* **Jerarquía:**
  * **H1 (Títulos de Pantalla):** `28px` – `32px`, peso `700 (Bold)`, tracking `-0.02em`.
  * **H2 (Categorías de Menú):** `20px` – `22px`, peso `600 (SemiBold)`, tracking `-0.01em`.
  * **Títulos de Producto:** `16px` – `17px`, peso `600 (SemiBold)`.
  * **Cuerpo / Descripciones:** `14px` – `15px`, peso `400 (Regular)`, interlineado `1.4`.
  * **Precios y Datos Numéricos:** Usar `font-variant-numeric: tabular-nums` para alineación perfecta.

### 2.3 Geometría, Bordes y Sombras
* **Radio de Borde (*Border Radius*):**
  * Tarjetas de producto y modales: `20px` – `24px`.
  * Botones principales e inputs: `14px` (o `9999px` estilo píldora para etiquetas y filtros).
* **Sombras (Elevación sutil):**
  * `box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);` (en reposo).
  * `box-shadow: 0 8px 30px rgba(0, 102, 117, 0.25);` (exclusivo para el botón CTA principal flotante).

---

## 3. Arquitectura de Componentes y Pantallas

### 3.1 Pantalla de Bienvenida / Acceso Rápido
* **Layout:** Centrado vertical con amplio espacio negativo (*whitespace*).
* **Elementos:**
  1. Logotipo de **KiKOI Coffee** limpio en la parte superior.
  2. Copy directo: *"Ordena más rápido tu café favorito"*.
  3. **Input de Teléfono:** Campo amplio (`height: 54px`), fondo `#F5F5F7`, borde enfocado en `#006675`, teclado numérico automático (`type="tel"`).
  4. **Botón CTA:** Ancho completo, fondo `#006675`, texto `#FFFFFF` ("Comenzar").

### 3.2 Navegación y Categorías
* **Barra Superior Fija (*Sticky Header*):** Efecto *glassmorphism* con saludo personalizado al cliente, estado de la tienda (Abierto / Tiempo estimado de entrega) e ícono de carrito con contador en `#006675`.
* **Selector de Categorías Horizontal:** Pestañas deslizables estilo píldora:
  * *Destacados (Sándwich Kiiro)*
  * *Cafés de Especialidad*
  * *Bebidas Frías / Lattes*
  * *Postres*
  * *Estado activo:* Fondo `#006675` con texto `#FFFFFF`. *Estado inactivo:* Fondo `#F5F5F7` con texto `#1D1D1F`.

### 3.3 Tarjetas de Producto (*Product Cards*)
* **Diseño:** Tarjeta limpias con fotografía de alta resolución en formato cuadrado (`1:1`) o `4:3` con esquinas redondeadas (`16px`).
* **Contenido:** Nombre del platillo/bebida, descripción breve (máx. 2 líneas), precio destacado y botón rápido `+` circular en `#006675` con ícono blanco.
* **Insignias Especiales:** Etiqueta sutil en `#006675` con texto blanco para productos estrella (ej. `"Original KiKOI"` en el Sándwich Kiiro).

### 3.4 Modal de Personalización (Bottom Sheet estilo iOS)
Al seleccionar una bebida (ej. Latte Frío):
* Despliegue tipo *Sheet* desde la parte inferior con esquinas superiores redondeadas (`28px`).
* **Opciones de Personalización:** Selectores limpios tipo radio-button o tarjetas seleccionables (borde `#006675` de `2px` cuando está seleccionado) para:
  * Tipo de leche (Entera, Deslactosada, Coco).
  * Nivel de dulzor (Normal, Sin azúcar).
  * Notas adicionales para el barista.
* **Barra Inferior Fija del Modal:** Selector de cantidad (`- 1 +`) y botón principal `"Agregar • $XX.00"` en `#006675` con texto `#FFFFFF`.

---

## 4. Directrices para Agentes de Desarrollo (Reglas de Código)

1. **Mobile-First Estricto:** Toda vista debe diseñarse primero para viewports de `375px` a `430px` (iPhone) y escalar hacia escritorio centrando el contenedor principal (`max-width: 480px` o `768px` en grid de 2 columnas).
2. **Microinteracciones:**
   * Aplicar escala táctil al presionar botones (`transform: scale(0.97)` con transición `150ms cubic-bezier(0.2, 0, 0, 1)`).
   * Usar *Skeleton Screens* en gris `#F5F5F7` mientras cargan las imágenes del menú; nunca usar spinners genéricos.
3. **Imágenes:** Formato `.webp` optimizado, fondo limpio o iluminación cálida natural que armonice con `#006675`.
4. **Cero Fricción en el Checkout:** Mantener el número de teléfono en sesión (`sessionStorage` / estado global) para que el usuario no tenga que volver a escribirlo al confirmar su pedido.

---

## 5. Stack y Arquitectura
* **Framework:** React 19 + React Router (wouter) + Tailwind CSS 3.
* **Estado:** Zustand (`cartStore.js`).
* **Notificaciones:** Sonner.
* **Estructura de carpetas:**
  * `src/pages/` — vistas (Inicio, Menu, Galeria, Eventos, Wallet, OrderReady).
  * `src/components/pc/` — componentes de página/complejos.
  * `src/utils/` — utilidades y primitivas reutilizables.
  * `src/store/` — stores adicionales.
  * `src/ui/` — primitivas de diseño (Button, Card, Input, Badge, BottomSheet) — **nuevo**.
  * `src/styles/` — tokens CSS y estilos globales.

Regla: cualquier componente nuevo debe consumir los tokens definidos en la Sección 2 y en `tailwind.config.js`. No hardcodear colores fuera de la paleta.
