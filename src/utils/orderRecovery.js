// El pedido activo se guarda por cliente. La clave global anterior mezclaba pedidos de distintas personas
// que usaban el mismo navegador, así que se elimina.
const activeOrderKey = (customerId) => `kikoi_active_order:${customerId}`;
localStorage.removeItem('kikoi_active_order');

// El backend expondrá el endpoint por id. Estos valores se pueden sobreescribir
// con variables de entorno sin tocar los componentes.
const ORDER_API_BASE = process.env.REACT_APP_ORDER_API_BASE || 'https://kikoi-management.mindnt.com.mx';
const ORDER_BY_ID_PATH = process.env.REACT_APP_ORDER_BY_ID_PATH || '/orders';

export const saveActiveOrder = (customerId, snapshot) => {
	if (!customerId || !snapshot) return;
	localStorage.setItem(activeOrderKey(customerId), JSON.stringify({ ...snapshot, customerId }));
};

export const loadActiveOrder = (customerId) => {
	if (!customerId) return null;
	try {
		const raw = localStorage.getItem(activeOrderKey(customerId));
		return raw ? JSON.parse(raw) : null;
	} catch (_) {
		localStorage.removeItem(activeOrderKey(customerId));
		return null;
	}
};

export const clearActiveOrderStorage = (customerId) => {
	if (!customerId) return;
	localStorage.removeItem(activeOrderKey(customerId));
};

export const normalizeRecoveredOrder = (data, fallback = {}) => {
	if (!data) return null;
	return {
		...fallback,
		...data,
		saleId: data.saleId ?? data.id ?? data.sale_id ?? fallback.saleId ?? null,
		orderCode: data.orderCode ?? data.code_order ?? fallback.orderCode ?? null,
		cartItems: data.cartItems ?? data.items ?? fallback.cartItems ?? [],
		orderType: data.orderType ?? fallback.orderType ?? 'Sucursal',
		addressString: data.addressString ?? data.delivery_address ?? fallback.addressString ?? '',
		envioCost: Number(data.envioCost ?? data.shipping ?? fallback.envioCost ?? 0),
		totalAmount: Number(data.totalAmount ?? data.client_total ?? fallback.totalAmount ?? 0),
	};
};

/**
 * Consulta la orden guardada por id. El endpoint del usuario puede responder
 * con `{ status: 'success', data }`, con `{ order }` o directamente con la orden.
 */
export const fetchOrderById = async (orderId) => {
	if (!orderId) return null;
	const base = ORDER_API_BASE.replace(/\/$/, '');
	const path = ORDER_BY_ID_PATH.startsWith('/') ? ORDER_BY_ID_PATH : `/${ORDER_BY_ID_PATH}`;
	const url = `${base}${path}/${encodeURIComponent(orderId)}`;

	const response = await fetch(url);
	if (!response.ok) throw new Error(`No se pudo recuperar la orden (${response.status}).`);

	const payload = await response.json();
	return payload?.data ?? payload?.order ?? payload ?? null;
};
