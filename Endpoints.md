# Endpoints para la app de menú digital: puntos y códigos de descuento

Guía de los endpoints que usa la app del cliente para mostrar y usar sus **puntos** y sus **códigos de descuento**, y para cobrar una compra.

---

## 1. Cómo llamar a la API

**Base URL:** `https://<tu-servidor>` (el que corresponda a tu backend).

**Autenticación:** todas las rutas requieren la llave de la sucursal en el header:

```http
X-Nebula-Key: <llave de la sucursal>
```

El nombre del header es el valor por defecto (`NEBULA_TENANT_KEY_HEADER`). Si el servidor lo cambió, usa ese nombre.

**Formato:**
- Las peticiones y respuestas son JSON (`Content-Type: application/json`).
- Los montos van en pesos con decimales (`149.00`). Los puntos son enteros.
- Los errores devuelven `{"detail": "mensaje"}`. Los códigos más comunes son `400` (datos inválidos o regla de negocio), `404` (no encontrado) y `409` (conflicto, por ejemplo un teléfono repetido o un código ya usado este mes).

---

## 2. Conceptos clave

### Puntos

- **Se ganan** al pagar con efectivo, débito o crédito. Los puntos se calculan sobre el total cobrado, después de descuentos:
  `puntos = floor(total / pesos_per_point)`.
  Una compra pagada con puntos no gana puntos.
- **Se canjean** al pagar con `payment_method: "points"`. El costo en puntos es:
  `puntos = ceil(total / point_value_in_pesos)`, con un mínimo de `min_points_to_redeem`.
  Requiere cliente y no se puede usar para pagar el envío.
- **Saldo:** `points_balance` es lo que el cliente puede gastar. `points_lifetime_earned` es todo lo que ha ganado en su historia y no baja al canjear.
- **Cancelaciones:** si una venta se cancela, se devuelven los puntos canjeados y se revierten los ganados.
- **Caducidad:** `points_expiry_days` se puede configurar, pero **todavía no se aplica automáticamente**. Ver la sección 7.

### Códigos de descuento

- Un código tiene un tipo (`percentage` o `fixed_amount`), un valor, una vigencia (`start_date` y `end_date`) y el tipo de venta donde aplica (`in_store`, `pickup`, `delivery`).
- Su **alcance** puede ser un producto (`item`), un grupo de productos (`group`) o una categoría (`category`). El descuento aplica a todas las unidades que caen en ese alcance.
- Si al código le faltan productos para activarse, el sistema **los agrega automáticamente** al carrito (solo en alcance `item` o `group`).
- **Cada cliente puede canjear un código una sola vez por mes calendario.** Los códigos no son personales: cualquier cliente puede usar cualquier código activo y vigente, siempre que no lo haya usado ya ese mes.

---

## 3. Flujo recomendado en la app

1. **Mostrar saldo y movimientos:** `GET /customers/{customer_id}/points`.
2. **Mostrar códigos disponibles y usados:** `GET /discount-codes/customers/{customer_id}/monthly`.
3. **Validar un código contra el carrito:** `POST /discount-codes/preview`. Úsalo antes de cobrar para mostrar el descuento y los productos que se agregarían.
4. **Cobrar:** `POST /sales/checkout` con los productos, el `customer_id`, el `payment_method` y el `discount_code`.

---

## 4. Clientes y puntos

### `GET /customers/{customer_id}`

Datos del cliente con su saldo.

**Respuesta (resumen):** `id`, `name`, `username`, `tel`, `email`, `address`, `points_balance`, `points_lifetime_earned`.

- `404`: cliente no encontrado o dado de baja.

### `GET /customers/{customer_id}/points`

Saldo y movimientos de puntos, del más reciente al más antiguo.

**Query:** `limit` (por defecto 50), `offset` (por defecto 0).

**Respuesta:**
```json
{
  "customer": { "id": 7, "name": "Ana", "points_balance": 35, "points_lifetime_earned": 120 },
  "movements": [
    {
      "id": 41,
      "customer_id": 7,
      "movement_type": "earned",
      "points": 15,
      "balance_after": 35,
      "sale_id": 301,
      "notes": "Puntos por compra en punto de venta",
      "created_at": "2026-11-20T18:32:00Z"
    }
  ],
  "total_movements": 1,
  "limit": 50,
  "offset": 0
}
```

**`movement_type`:** `earned` (ganados), `redeemed` (canjeados), `adjusted` (ajuste manual), `expired` (caducados).

### `GET /points-config`

Reglas del programa. Úsalo para mostrar en la app cuánto gana y cuánto vale cada punto.

**Respuesta:**
```json
{
  "id": 1,
  "pesos_per_point": 10.00,
  "point_value_in_pesos": 1.00,
  "min_points_to_redeem": 10,
  "points_expiry_days": null,
  "is_active": true,
  "updated_at": "2026-11-01T10:00:00Z"
}
```

- Si `is_active` es `false`, el programa está apagado: no se ganan ni se canjean puntos.
- Con `pesos_per_point: 10` y `point_value_in_pesos: 1`, cada $10 gastados dan 1 punto, y cada punto vale $1 al pagar.

### `GET /customers/{customer_id}/sales-history`

Historial de compras del cliente y visitas del mes en curso.

**Query:** `limit` (por defecto 20), `offset` (por defecto 0).

### `POST /customers`

Registra un cliente nuevo. Si tu app tiene registro, aquí se crea el cliente con su registro de puntos en cero.

**Body:**
```json
{
  "name": "Juan Pérez",
  "username": "juanp",
  "tel": "5512345678",
  "email": "juan@example.com",
  "address": "Calle 123, Col. Centro",
  "maps_url": "https://maps.app.goo.gl/abc123",
  "notes": null
}
```

- `201`: cliente creado.
- `409`: el teléfono o el usuario ya están registrados por otro cliente activo.

Solo `name` es obligatorio. El teléfono se guarda solo con dígitos (7 a 15). El usuario se guarda en minúsculas y sin `@`.

### `PUT /customers/{customer_id}`

Actualiza datos del cliente. Todos los campos son opcionales; manda solo los que cambian.

- `404`: no encontrado. `409`: el teléfono ya está en uso.

---

## 5. Códigos de descuento

### `GET /discount-codes`

Lista los códigos activos.

**Query:** `include_inactive` (por defecto `false`).

Cada código trae `id`, `code`, `name`, `description`, `discount_type`, `discount_value`, `min_quantity`, `scope_type`, `start_date`, `end_date`, `applies_to_sale_types`, y sus productos o categoría.

### `GET /discount-codes/customers/{customer_id}/monthly`

**Lo que necesitas para la pantalla "Mis códigos".** Devuelve, para el mes en curso:

- `used`: los códigos que el cliente ya canjeó, con la venta donde los usó (`last_use`).
- `available`: los códigos activos, dentro de su vigencia, que aún puede usar.

**Respuesta (resumen):**
```json
{
  "customer_id": 7,
  "month": "2026-12",
  "month_start": "2026-12-01T00:00:00Z",
  "month_end": "2027-01-01T00:00:00Z",
  "used": [
    {
      "id": 3,
      "code": "CAFE20",
      "name": "20% en cafés",
      "last_use": { "sale_id": 301, "code_order": "A-0301", "sale_date": "2026-12-02T09:15:00Z", "status": "completed" }
    }
  ],
  "available": [
    { "id": 5, "code": "POSTRE10", "name": "10% en postres", "discount_type": "percentage", "discount_value": 10 }
  ]
}
```

- `404`: cliente no encontrado.

### `GET /discount-codes/usage?code=CAFE20&customer_id=7`

Indica si el cliente ya usó ese código este mes.

**Respuesta:** `redeemed` (bool), `uses_count`, `last_use`, `month`.

- `404`: el código no existe.

### `POST /discount-codes/preview`

**Úsalo antes de cobrar.** Valida el código contra el carrito y calcula el descuento sin guardar nada.

**Body:**
```json
{
  "code": "CAFE20",
  "sale_type": "in_store",
  "customer_id": 7,
  "items": [
    { "item_id": 12, "quantity": 2, "unit_price": 55.00, "variants_cost": 10.00 }
  ]
}
```

**Respuesta (resumen):**
```json
{
  "discount_amount": 26.00,
  "matched_units": 2,
  "subtotal": 130.00,
  "added_items": []
}
```

- `items` (no mostrado arriba): los productos y categoría configurados en el código.
- `added_items`: productos que el sistema agregaría para activar el código. Muéstralos al cliente antes de cobrar.
- `400`: código sin productos configurados, fuera de vigencia, o tipo de venta no permitido.
- `404`: el código no existe.
- `409`: el cliente ya usó el código este mes.

### Canje del código

El código se aplica al cobrar. Hay tres formas, según el flujo:

| Caso | Endpoint | Cómo se envía el código |
|---|---|---|
| Cobrar una compra nueva (**recomendado para la app**) | `POST /sales/checkout` | Campo `discount_code` en el body |
| Cobrar una venta que ya existe | `POST /sales/{sale_id}/checkout` | Campo `discount_code` en el body |
| Agregar un código a una venta ya abierta | `POST /sales/{sale_id}/redeem-code` | Body `{"code": "CAFE20"}` |

Para quitar el código de una venta abierta: `DELETE /sales/{sale_id}/discount-code`.

La validación de "un uso por mes" se aplica solo si la venta tiene `customer_id`.

---

## 6. Cobro de la compra

### `POST /sales/checkout`

Crea la venta con sus productos, aplica el código y cobra, todo en una sola transacción. Si algo falla, no queda nada a medias.

**Body:**
```json
{
  "sale_type": "in_store",
  "customer_id": 7,
  "payment_method": "points",
  "discount_code": "CAFE20",
  "notes": "Sin azúcar",
  "items": [
    { "item_id": 12, "quantity": 2, "variant_option_ids": [37], "notes": null },
    { "item_id": 30, "quantity": 1 }
  ]
}
```

**Campos:**
- `sale_type`: `in_store`, `pickup` o `delivery`.
- `payment_method`: `cash`, `debit`, `credit` o `points`.
- `customer_id`: obligatorio para pagar con `points`. Opcional en los demás casos (sin él no se ganan puntos).
- `delivery_location_id`: obligatorio para `delivery`.
- `discount_code`: opcional.
- `items[].variant_option_ids`: IDs de las opciones elegidas (por ejemplo, "Caliente" o "Grande").

**Errores que vas a encontrar:**
- `400 Saldo insuficiente`: el cliente no tiene los puntos necesarios. El mensaje indica cuántos necesita y cuántos tiene.
- `400 Selecciona un cliente para pagar con puntos`.
- `400 El envío no se puede pagar con puntos`.
- `400 El programa de puntos no está activo`.
- `409`: el código ya fue usado por el cliente este mes.

**Respuesta:** la venta creada, con sus líneas, totales, `points_redeemed`, `points_earned` y `discount_amount`.

---

## 7. Lo que todavía no existe

Esto es importante para tu plan de niveles y regalos. Hoy el backend **no tiene**:

- **Niveles.** No hay una tabla ni una regla de nivel. Lo más cercano es `points_lifetime_earned`: la app puede calcular el nivel con esa cifra y umbrales propios, pero el backend no lo guarda.
- **Regalos automáticos por nivel.** Los códigos no están asignados a clientes, así que no hay forma de darle a un cliente un código exclusivo. Para lograrlo hace falta una de estas dos opciones:
  - **a)** Asignar códigos a clientes específicos (por ejemplo, un código "solo para Nivel Oro" que solo ese cliente pueda ver y usar).
  - **b)** Crear una tabla de recompensas por nivel, con el registro de cuáles ya se entregaron.
- **Caducidad de puntos.** La configuración existe, pero ningún proceso descuenta puntos vencidos. Si la necesitas, hace falta un job diario que cree movimientos `expired`.
- **Login de cliente.** El esquema tiene tablas para PIN y sesiones de cliente, pero no hay rutas para usarlas. Hoy la app identifica al cliente solo por `customer_id`.

---

## 8. Advertencia de seguridad

La llave de la sucursal da acceso a **todos** los endpoints del backend, incluidos los de administración. Si está en el código de la app, cualquiera que la extraiga puede:

- Consultar el saldo y el historial de cualquier cliente, cambiando el `customer_id`.
- Crear movimientos de puntos (`POST /customers/{id}/points`) o cambiar la configuración de puntos (`PUT /points-config`).

Antes de publicar la app, conviene que la app solo pueda usar rutas de cliente, con una sesión por cliente (por ejemplo, PIN o teléfono más código de un solo uso). No uses `POST /customers/{id}/points` ni `PUT /points-config` desde la app.
