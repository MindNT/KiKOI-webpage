//const NEBULA_BASE = 'https://nebulacorev1.mindnt.com.mx';
//const NEBULA_KEY = 'NEB-FEE03F59-5EB8FA91';

const NEBULA_BASE = 'http://localhost:8000';
const NEBULA_KEY = 'nbl_dev_principal_7f3a9c1e';

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const FULL_DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export const getCurrentDay = () => DAY_KEYS[new Date().getDay()];
export const getCurrentDayName = () => FULL_DAY_NAMES[new Date().getDay()];

export const normalizePhone = (value) => String(value ?? '').replace(/\D/g, '');

const getHeaders = (withBody = false) => ({
	...(NEBULA_KEY ? { 'X-Nebula-Key': NEBULA_KEY } : {}),
	...(withBody ? { 'Content-Type': 'application/json' } : {}),
});

const responseError = async (response) => {
	// FastAPI devuelve { detail } con el motivo exacto (p. ej. código inactivo).
	try {
		const body = await response.json();
		if (typeof body?.detail === 'string') return body.detail;
		if (body?.message) return body.message;
		if (body?.error) return body.error;
	} catch (_) {
		// Sin cuerpo JSON utilizable.
	}

	if (response.status === 401) return 'Llave de sucursal inválida o faltante.';
	if (response.status === 409) return 'Ese cliente ya está registrado.';
	if (response.status === 404) return 'No encontramos el recurso solicitado.';
	if (response.status === 503) return 'El servicio no está disponible en este momento.';

	return response.status === 400
		? 'Revisa los datos de la orden e intenta de nuevo.'
		: 'No se pudo completar la solicitud.';
};

const handleResponse = async (response) => {
	if (response.ok) return response.json();
	throw new Error(await responseError(response));
};

const nebulaRequest = async (path, { method = 'GET', body, query } = {}) => {
	const url = new URL(`${NEBULA_BASE}${path}`);

	if (query) {
		Object.entries(query).forEach(([key, value]) => {
			if (value !== undefined && value !== null && value !== '') {
				url.searchParams.set(key, String(value));
			}
		});
	}

	const response = await fetch(url.toString(), {
		method,
		headers: getHeaders(body !== undefined),
		body: body !== undefined ? JSON.stringify(body) : undefined,
	});

	return handleResponse(response);
};

const pickEntity = (payload) => {
	if (payload && !Array.isArray(payload) && typeof payload === 'object' && payload.data !== undefined) {
		return payload.data;
	}
	return payload;
};

/* -------------------------------------------------------------------------- */
/* Menú                                                                       */
/* -------------------------------------------------------------------------- */

export const fetchNebulaMenu = async (type) => {
	const data = await nebulaRequest(`/menu/${type}`, { query: { day: getCurrentDay() } });
	return Array.isArray(data) ? data : [];
};

export const fetchMasVendidos = async (limit = 5) => {
	const data = await nebulaRequest('/menu/mas-vendidos', {
		query: { limit, day: getCurrentDay() },
	});
	return Array.isArray(data) ? data : [];
};

// Array plano de productos destacados activos y disponibles hoy.
// Verificado en vivo: este backend compara `day` contra available_days con
// siglas (mon, tue, ...). Si un entorno guarda nombres completos, hacemos
// fallback trayendo todos y filtrando en cliente por cualquiera de los dos.
export const fetchDestacados = async () => {
	const day = getCurrentDay();
	const byDay = await nebulaRequest('/menu/destacados', { query: { day } });
	const list = Array.isArray(byDay) ? byDay : [];
	if (list.length) return list;

	const all = await nebulaRequest('/menu/destacados');
	const allList = Array.isArray(all) ? all : [];
	const fullDayName = getCurrentDayName();
	return allList.filter(item =>
		(item.available_days || []).some(value => value === day || value === fullDayName)
	);
};

/**
 * Normaliza un producto de Nebula para el modal de detalle.
 * Conserva los IDs de las opciones para poder enviar variant_option_ids al crear la venta.
 */
export const prepareProductForDetail = (product) => {
	const groups = product.variant_groups || [];
	const variantsMap = {};
	const variantsIdsMap = {};
	const defaultSelections = [];

	groups.forEach(group => {
		variantsMap[group.name] = {};
		variantsIdsMap[group.name] = {};

		(group.options || []).forEach(option => {
			variantsMap[group.name][option.name] = Number(option.price_delta) || 0;
			variantsIdsMap[group.name][option.name] = option.id;
		});

		if (group.is_required && group.options?.length) {
			defaultSelections.push({
				category: group.name,
				option: group.options[0].name,
				optionId: group.options[0].id,
				price: Number(group.options[0].price_delta) || 0,
			});
		}
	});

	return {
		...product,
		price: Number(product.price) || 0,
		img: product.img_url || product.img,
		variantsMap,
		variantsIdsMap,
		defaultSelections,
		requiredVariants: groups.filter(group => group.is_required).map(group => group.name),
	};
};

/* -------------------------------------------------------------------------- */
/* Clientes                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Búsqueda exacta por teléfono, username o nombre (q).
 * Devuelve la lista completa para que el front decida: 1 resultado o varios.
 */
export const searchCustomers = async (query) => {
	const q = String(query ?? '').trim();
	if (!q) return [];
	const payload = await nebulaRequest('/customers', { query: { q } });
	const customers = pickEntity(payload);
	return Array.isArray(customers) ? customers : [];
};

export const findCustomerByPhone = async (phone) => {
	const digits = normalizePhone(phone);
	if (!digits) return null;

	const payload = await nebulaRequest('/customers', { query: { q: digits } });
	const customers = pickEntity(payload);
	const list = Array.isArray(customers) ? customers : [];

	const exact = list.find(customer =>
		normalizePhone(customer.tel) === digits ||
		normalizePhone(customer.username) === digits ||
		String(customer.name || '').trim().toLowerCase() === digits
	);

	// El backend busca exacto; si devuelve uno, lo usamos. Si devuelve varios,
	// preferimos la coincidencia exacta y, en su defecto, el primero.
	return exact || list[0] || null;
};

export const createCustomer = async ({ name, tel, email, username }) => {
	const payload = await nebulaRequest('/customers', {
		method: 'POST',
		body: {
			name,
			username: username || normalizePhone(tel),
			tel: normalizePhone(tel),
			email: email || null,
			address: null,
			maps_url: null,
			notes: null,
		},
	});
	return pickEntity(payload);
};

/* -------------------------------------------------------------------------- */
/* Historial de ventas del cliente                                            */
/* -------------------------------------------------------------------------- */

const normalizeSalesHistory = (payload, fallback = {}) => ({
	customer_id: payload?.customer_id ?? fallback.customer_id ?? null,
	month: payload?.month ?? fallback.month ?? '',
	monthly_visits: Number(payload?.monthly_visits ?? fallback.monthly_visits ?? 0),
	total_sales: Number(payload?.total_sales ?? fallback.total_sales ?? 0),
	history: Array.isArray(payload?.history) ? payload.history : [],
	limit: Number(payload?.limit ?? fallback.limit ?? 20),
	offset: Number(payload?.offset ?? fallback.offset ?? 0),
});

/**
 * GET /customers/{customer_id}/sales-history
 * limit: default 20, máx. 100; offset: default 0.
 * Sin maquetado: si falla, el error sube y la UI no muestra niveles ni
 * ofertas que no sean reales.
 */
export const getCustomerSalesHistory = async (customerId, { limit = 20, offset = 0 } = {}) => {
	const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
	const safeOffset = Math.max(0, Number(offset) || 0);

	if (!customerId) {
		return normalizeSalesHistory({ history: [], limit: safeLimit, offset: safeOffset });
	}

	const payload = await nebulaRequest(`/customers/${customerId}/sales-history`, {
		query: { limit: safeLimit, offset: safeOffset },
	});
	return normalizeSalesHistory(pickEntity(payload), { limit: safeLimit, offset: safeOffset });
};

/* -------------------------------------------------------------------------- */
/* Ubicaciones de entrega                                                     */
/* -------------------------------------------------------------------------- */

/**
 * GET /delivery-locations
 * Devuelve únicamente los lugares activos, ya ordenados por sort_order e id.
 * Cada elemento trae id, name, delivery_cost, notes e is_active.
 */
export const fetchDeliveryLocations = async () => {
	const payload = await nebulaRequest('/delivery-locations');
	const locations = pickEntity(payload);
	if (!Array.isArray(locations)) return [];

	return locations.map(location => ({
		...location,
		id: Number(location.id),
		name: String(location.name ?? ''),
		delivery_cost: Number(location.delivery_cost) || 0,
		notes: location.notes ?? null,
		is_active: location.is_active !== false,
		sort_order: Number(location.sort_order) || 0,
	}));
};

/* -------------------------------------------------------------------------- */
/* Ventas                                                                     */
/* -------------------------------------------------------------------------- */

export const SALE_TYPE_BY_ORDER_TYPE = {
	Sucursal: 'in_store',
	PickUp: 'pickup',
	Domicilio: 'delivery',
};

/* -------------------------------------------------------------------------- */
/* Ofertas y códigos de descuento                                             */
/* -------------------------------------------------------------------------- */

// El backend devuelve applies_to_sale_types como texto JSON; lo normalizamos.
const parseSaleTypes = (value) => {
	if (Array.isArray(value)) return value;
	if (typeof value !== 'string') return [];
	try {
		const parsed = JSON.parse(value);
		return Array.isArray(parsed) ? parsed : [];
	} catch (_) {
		return [];
	}
};

const normalizeDiscountCode = (code) => ({
	...code,
	applies_to_sale_types: parseSaleTypes(code.applies_to_sale_types),
	items: Array.isArray(code.items) ? code.items : [],
});

/**
 * GET /discount-codes/customers/{customer_id}/monthly
 * used: códigos canjeados este mes (con last_use); available: sin canjear este mes.
 */
export const fetchMonthlyDiscountCodes = async (customerId) => {
	const payload = await nebulaRequest(`/discount-codes/customers/${Number(customerId)}/monthly`);
	return {
		customerId: payload.customer_id,
		month: payload.month,
		monthEnd: payload.month_end,
		used: (payload.used || []).map(normalizeDiscountCode),
		available: (payload.available || []).map(normalizeDiscountCode),
	};
};

/**
 * POST /discount-codes/preview: calcula sin tocar ninguna venta.
 * addedItems son las unidades que el canje agregará; discountAmount el descuento.
 */
export const previewDiscountCode = async ({ code, saleType, customerId, items }) => {
	const payload = await nebulaRequest('/discount-codes/preview', {
		method: 'POST',
		body: {
			code,
			sale_type: saleType,
			customer_id: customerId ?? null,
			items: items.map(line => ({
				item_id: Number(line.itemId),
				quantity: Number(line.quantity) || 1,
				unit_price: Number(line.unitPrice) || 0,
				variants_cost: Number(line.variantsCost) || 0,
			})),
		},
	});
	return {
		addedItems: (payload.added_items || []).map(item => ({
			itemId: item.item_id,
			name: item.name,
			price: Number(item.price) || 0,
			imgUrl: item.img_url || null,
			quantity: Number(item.quantity) || 0,
		})),
		discountAmount: Number(payload.discount_amount) || 0,
		matchedUnits: Number(payload.matched_units) || 0,
		subtotal: Number(payload.subtotal) || 0,
	};
};

/**
 * POST /sales/{sale_id}/redeem-code: agrega las unidades faltantes y aplica el
 * descuento. Debe llamarse UNA sola vez por venta; el llamador lo garantiza.
 */
export const redeemDiscountCode = async (saleId, code) =>
	pickEntity(await nebulaRequest(`/sales/${saleId}/redeem-code`, {
		method: 'POST',
		body: { code },
	}));

export const createSale = async ({ saleType, customerId, deliveryLocationId = null }) => {
	const payload = await nebulaRequest('/sales', {
		method: 'POST',
		body: {
			sale_type: saleType,
			customer_id: customerId ?? null,
			requires_invoice: false,
			notes: null,
			created_by: null,
			delivery_location_id: deliveryLocationId != null ? Number(deliveryLocationId) : null,
		},
	});
	return pickEntity(payload);
};

export const addSaleItem = async (saleId, {
	itemId,
	quantity,
	variantOptionIds = [],
	discountAmount = 0,
	notes = null,
}) => {
	const payload = await nebulaRequest(`/sales/${saleId}/items`, {
		method: 'POST',
		body: {
			item_id: Number(itemId),
			quantity: Number(quantity),
			variant_option_ids: variantOptionIds.map(Number).filter(id => Number.isFinite(id) && id > 0),
			discount_amount: Number(discountAmount) || 0,
			notes,
		},
	});
	return pickEntity(payload);
};

// Actualiza datos de entrega/notas SIN tocar los totales que calculó Nebula:
// `subtotal`, `tax_amount` y `total_amount` son para el desglose del POS.
// Tampoco se envían `payment_method` ni `status`.
export const updateSale = async (saleId, patch) =>
	pickEntity(await nebulaRequest(`/sales/${saleId}`, { method: 'PUT', body: patch }));

export const applySaleDiscount = async (saleId, { source, discountId }) =>
	pickEntity(await nebulaRequest(`/sales/${saleId}/apply-discount`, {
		method: 'POST',
		body: { source, discount_id: Number(discountId) },
	}));

export const recalculateSale = async (saleId) =>
	pickEntity(await nebulaRequest(`/sales/${saleId}/recalculate`, { method: 'POST' }));

export const getSale = async (saleId) =>
	pickEntity(await nebulaRequest(`/sales/${saleId}`));

/* -------------------------------------------------------------------------- */
/* KiKOI Points                                                               */
/* -------------------------------------------------------------------------- */

export const fetchCustomerById = async (customerId) =>
	pickEntity(await nebulaRequest(`/customers/${Number(customerId)}`));

// GET /points-config: reglas del programa. Si is_active es false, no se ganan ni canjean puntos.
export const fetchPointsConfig = async () => {
	const config = pickEntity(await nebulaRequest('/points-config'));
	return {
		pesosPerPoint: Number(config?.pesos_per_point) || 0,
		pointValueInPesos: Number(config?.point_value_in_pesos) || 0,
		minPointsToRedeem: Number(config?.min_points_to_redeem) || 0,
		isActive: config?.is_active !== false,
	};
};

// GET /customers/{id}/points: movimientos del más reciente al más antiguo.
export const fetchCustomerPoints = async (customerId, { limit = 20, offset = 0 } = {}) => {
	const payload = pickEntity(await nebulaRequest(`/customers/${Number(customerId)}/points`, {
		query: { limit, offset },
	}));
	return {
		customer: payload?.customer ?? null,
		movements: Array.isArray(payload?.movements) ? payload.movements : [],
		totalMovements: Number(payload?.total_movements) || 0,
	};
};

// Costo del pedido en puntos: ceil(total / point_value). Espejo de la regla del backend.
export const pointsCostFor = (amount, config) => {
	if (!config?.isActive || !config.pointValueInPesos || amount <= 0) return 0;
	return Math.ceil(Number((amount / config.pointValueInPesos).toFixed(6)));
};

// min_points_to_redeem es un umbral de saldo: sin esa cantidad en la cuenta no se puede pagar con puntos.
export const meetsMinPointsToRedeem = (balance, config) =>
	(Number(balance) || 0) >= (config?.minPointsToRedeem || 0);

// Espejo de floor(total / pesos_per_point). Se calcula sobre el total cobrado.
export const pointsEarnedFor = (amount, config) => {
	if (!config?.isActive || !config.pesosPerPoint || amount <= 0) return 0;
	return Math.floor(Number((amount / config.pesosPerPoint).toFixed(6)));
};

/**
 * POST /sales/checkout: crea la venta, agrega el código de descuento y cobra
 * en una sola transacción. Úsalo para pagar con puntos (payment_method: "points").
 */
export const checkoutSale = async ({
	saleType,
	customerId,
	paymentMethod,
	discountCode = null,
	notes = null,
	items,
}) => pickEntity(await nebulaRequest('/sales/checkout', {
	method: 'POST',
	body: {
		sale_type: saleType,
		customer_id: Number(customerId),
		payment_method: paymentMethod,
		discount_code: discountCode || null,
		notes,
		items: items.map(line => ({
			item_id: Number(line.itemId),
			quantity: Number(line.quantity) || 1,
			variant_option_ids: (line.variantOptionIds || [])
				.map(Number)
				.filter(id => Number.isFinite(id) && id > 0),
			notes: null,
		})),
	},
}));


