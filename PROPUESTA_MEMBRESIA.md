# Propuesta: Membresía KiKOI (puntos, tarjetas sorpresa y códigos de tienda)

Objetivo: que el cliente vuelva más seguido al mes, que su siguiente compra sea más grande y que cada visita le deje algo que quiera usar.

---

## 1. Mecánica en tres piezas separadas

| Pieza | Qué es | Cómo se gana | Cómo se usa |
|---|---|---|---|
| **KiKOI Points** | Saldo que vale dinero (1 pt = $1 según configuración) | Compra en efectivo, débito o crédito | Paga pedidos en sucursal o PickUp, si tiene el saldo mínimo |
| **Tarjeta sorpresa** | Regalo de la membresía: un artículo del menú de hoy en $0 | Alcanzar un nivel de visitas en el mes | Se descubre al azar y se pide gratis. Vale 2 días desde que se alcanza el nivel. Solo Sucursal o PickUp |
| **Código de tienda** | Descuento que la tienda comparte (redes, campañas) | Lo recibe el cliente de la tienda | Se escribe en la pantalla de pago. No depende del nivel |

**Por qué separarlas:** los códigos de tienda son campañas que la tienda controla. Las tarjetas son el premio de fidelidad. Si mezclamos ambas, cada cambio de campaña afecta la membresía.

**Por qué funciona para recurrencia:** el nivel se calcula con visitas del mes. Cada mes empieza de cero, así que nadie queda fuera por un mal mes y siempre hay una meta cercana ("te falta 1 visita para la siguiente tarjeta").

---

## 2. Niveles y tarjetas

Cada nivel entrega **una** tarjeta sorpresa. Los umbrales están en `src/config/membership.js`.

| Nivel | Nombre | Visitas/mes | Tarjeta sorpresa |
|---|---|---|---|
| 1 | Primer sorbo | 1 | Sí |
| 2 | Café frecuente | 3 | Sí |
| 3 | Fan KiKOI | 5 | Sí |
| 4 | Embajador | 8 | Sí |
| 5 | Leyenda | 12 | Sí |

**Cómo funciona la tarjeta:**
1. El cliente alcanza el nivel. La tarjeta aparece como "Por descubrir" y tiene 2 días de vigencia (`rewardValidDays`).
2. Toca la tarjeta y se revela un artículo al azar del menú de hoy, con su precio tachado y "GRATIS".
3. Lo agrega al pedido. En el carrito se cobra en $0 y solo en Sucursal o PickUp.
4. Una tarjeta vale un solo artículo. Si el cliente no la descubre o no la pide en 2 días, se pierde.
5. Si sube de nivel, cada tarjeta conserva su propia ventana. Una tarjeta vencida no se recupera.

**Cuidado con el costo:** cada tarjeta regala un artículo entero. Ver sección 3.

---

## 3. Economía: cuánto cuesta el programa

Supuestos de ejemplo (cámbialos por tus cifras reales): cliente frecuente con **8 visitas/mes**, ticket promedio **$120** (= **$960 de ventas/mes**), precio promedio de un artículo del menú **$60**. El costo de una tarjeta es el precio del artículo que sale.

| Escenario | Tarjetas (8 visitas) | Costo | % de ventas |
|---|---|---|---|
| A. Tarjeta en cada nivel (1–4), pool completo | 4 | $240 | **25%** |
| B. Tarjeta desde nivel 2 | 3 | $180 | **19%** |
| C. Tarjeta desde nivel 3 | 2 | $120 | **12.5%** |
| D. Desde nivel 3, pool con tope de $100 (promedio supuesto $60) | 2 | $120 | **12.5%** |
| E. Desde nivel 3, pool con tope de $40 (promedio supuesto $30) | 2 | $60 | **6%** |

El tope de $100 limita el costo **máximo** por tarjeta a $100. El promedio real depende de cuántos artículos caen en ese rango en tu menú. Si la mayoría de tus bebidas cuesta menos de $60, el costo real baja del escenario D.

Más los puntos: con 1 pt por $20 (5% de regreso) el costo máximo adicional es $48.

Lectura:
- **Con la regla actual (escenario A), el cliente frecuente te cuesta 25% de sus ventas solo en tarjetas.** Es demasiado para un café con margen de producto alto.
- Recomiendo empezar en **escenario D**: tarjetas desde nivel 3 y tope de $100. El tope ya está activo (`rewardPoolMaxPrice = 100`). El nivel inicial de tarjetas está en `rewardFromLevel`, que hoy vale **1**. Para seguir la recomendación, cámbialo a 3. Si el costo real sale alto, baja el tope a $60 o $40.
- Meta sugerida: costo total de recompensas (tarjetas + puntos) por debajo de **15% de las ventas del cliente**.
- Valida tu margen bruto real por producto antes de fijar el tope. Estos números son ejemplos.

---

## 4. Reglas de uso (implementadas en la app)

- **Tarjetas:** una por nivel alcanzado. 2 días de vigencia desde que se alcanza el nivel. Un artículo por tarjeta.
- **Regalo solo en Sucursal o PickUp.** Si el carrito tiene un regalo, el pedido a domicilio se bloquea con aviso.
- **Regalo sin puntos:** si el carrito tiene un regalo, el pago con puntos se desactiva, porque el regalo se cobra en $0 en sucursal.
- **Códigos de tienda:** se escriben en la pantalla de pago, separada del carrito. Se validan contra el backend (vigencia, tipo de venta, un uso por mes por cliente). Solo clientes registrados pueden usarlos.
- **Pago con puntos:** solo en sucursal o PickUp. El envío se paga en efectivo o tarjeta.
- **Umbral de saldo:** para pagar con puntos el cliente necesita al menos `min_points_to_redeem` en su saldo. Es un umbral, no un cobro: el pedido cuesta `ceil(total / point_value)` puntos.
- **Compras con puntos no generan puntos nuevos.**
- **Invitados:** no ganan puntos ni tarjetas. Solo ven el programa.

---

## 5. Decisiones que necesito que confirmes

1. **¿Cuántas tarjetas?** Escenarios de la sección 3. Mi recomendación: desde nivel 3, o desde nivel 2 con tope de precio.
2. **Tope de precio para el pool: $100 (activo).** `rewardPoolMaxPrice = 100` en `src/config/membership.js`. El azar solo elige artículos de $100 o menos. Si el menú del día no tiene ninguno en ese rango, la tarjeta muestra un aviso.
3. **¿Caducan los puntos?** Propongo 180 días sin compras. Hoy el backend no lo aplica.
4. **¿Código de tienda y tarjeta se pueden combinar en el mismo pedido?** Hoy sí. Si quieres que no, hay que bloquearlo en `Billingcar.js`.
5. **¿Cuándo arranca el bono de puntos por nivel?** Hasta que el backend lo acredite, `bonusPointsEnabled` se queda en `false`.

---

## 6. Retención y comunicación

- **Al alcanzar un nivel:** "¡Ganaste una tarjeta sorpresa! Tienes 2 días para descubrirla."
- **Antes de vencer:** "Tu tarjeta vence mañana. Descúbrela antes de tu próxima visita."
- **Reactivación:** cliente sin visitas en 14 días recibe un mensaje con su saldo y su tarjeta pendiente, si la tiene.
- **Código de tienda:** la tienda lo comparte en redes o campañas. No necesita avisarse por la membresía.

---

## 7. Lo que falta en el backend (la app no puede hacerlo sola)

Hoy las tarjetas viven en `localStorage` del navegador. Es provisional: borrar el almacenamiento permite volver a descubrir la tarjeta, y el azar lo elige el navegador. El backend debe encargarse de esto:

1. **Tarjetas en el servidor.** Tabla `membership_reward_cards`: `customer_id`, `month`, `level`, `expires_at`, `status` (`pending`, `revealed`, `redeemed`, `expired`), `item_id`, `sale_id`, `revealed_at`, `redeemed_at`. Clave única `(customer_id, month, level)`.
2. **Descubrir en el servidor.** Endpoint tipo `POST /customers/{id}/reward-cards/{level}/reveal`: el servidor elige el artículo al azar del menú de hoy (con el tope de precio), lo guarda y lo devuelve. Si la tarjeta ya fue descubierta, devuelve el mismo artículo.
3. **Canje en el servidor.** Al levantar el pedido, el servidor valida: la tarjeta es del cliente, no venció, no se usó, el tipo de venta es `in_store` o `pickup`. Crea la línea del artículo con descuento total y marca la tarjeta como `redeemed`.
4. **Ventana de códigos de tienda.** Los códigos no son personales. Solo el backend puede validar vigencia y uso mensual de forma confiable.
5. **Job de bonos de nivel** (si se activan): movimiento `adjusted` con clave única `(customer_id, mes, nivel)`.
6. **Caducidad de puntos:** job diario que cree movimientos `expired`.
7. **Login de cliente:** hoy la app identifica al cliente solo por `customer_id`. Ver sección 8.

---

## 8. Seguridad antes de publicar (prioridad 1)

- La llave `X-Nebula-Key` está en `src/utils/nebulaApi.js`. Cualquiera que abra las herramientas del navegador puede leerla y llamar a rutas de administración, incluidas `POST /customers/{id}/points` y `PUT /points-config`.
- Mientras las tarjetas vivan en el navegador, un cliente con conocimientos técnicos puede descubrir y pedir más de una. Eso se corrige con la sección 7.
- La app solo debe usar rutas de cliente, con una sesión por cliente (PIN o código de un solo uso por WhatsApp/SMS).
- Hasta que eso exista, trata el programa como **beta cerrada**: ofrécelo a clientes conocidos y no lo anuncies.

---

## 9. Hoja de ruta

| Fase | Qué incluye | Estado |
|---|---|---|
| **0. App** | Wallet, pago con puntos, tarjetas sorpresa (provisionales), códigos de tienda en la pantalla de pago, saldo y accesos en el inicio | Hecho en esta entrega |
| **1. Antes de abrir** | Tarjetas en el servidor, login de cliente, retirar la llave de rutas de admin, prueba con 20 clientes | Pendiente (backend + auth) |
| **2. Backend de membresía** | Job de bonos, caducidad de puntos, endpoint de nivel | Pendiente (backend) |
| **3. Crecimiento** | Mensajes de reactivación, hitos, cumpleaños, referidos | Después de medir la fase 1 |

---

## 10. Métricas para saber si funciona

- Visitas por cliente activo al mes (sube = funciona).
- % de clientes que llegan a nivel 2 o más (meta sugerida: 30% a los 2 meses).
- % de tarjetas descubiertas y pedidas (si es bajo, la ventana de 2 días es muy corta o la tarjeta no interesa).
- Retención a 30 y 60 días.
- % de pedidos pagados con puntos.
- **Costo de recompensas / ventas** (meta: menos de 15%).
- Ticket promedio de clientes con programa contra los que no lo usan.
