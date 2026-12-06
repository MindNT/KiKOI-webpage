import { create } from 'zustand';
import {
	clearActiveOrderStorage,
	loadActiveOrder,
	saveActiveOrder,
} from './utils/orderRecovery';
import {
	fetchCustomerById,
	fetchPointsConfig as loadPointsConfig,
	getCustomerSalesHistory,
	getSale,
} from './utils/nebulaApi';

const PREPARATION_URL = 'https://kikoi-management.mindnt.com.mx/settings/preparation-time';
const DEFAULT_PREPARATION_MINUTES = 15;

const CUSTOMER_KEY = 'kikoi_customer';
const GUEST_KEY = 'kikoi_guest';

// Todo lo que pertenece a una sesión de cliente. Se limpia al cerrar sesión o al cambiar de cliente,
// para que los datos de una persona nunca se muestren a otra.
const userStateDefaults = () => ({
	customer: null,
	customerName: '',
	phoneNumber: '',
	customerId: null,
	isGuest: false,
	salesHistory: null,
	salesHistoryLoading: false,
	historyExhausted: false,
	pendingOffer: null,
	orderData: null,
	activeOrderId: null,
	orderEndTime: null,
	orderStatus: null,
	successNotified: false,
	showSuccess: false,
	showHistory: false,
	cartOpen: false,
	estelaresShown: false,
});

const sessionCustomer = (customer) => {
	const name = customer?.name || customer?.username || '';
	const phone = customer?.tel || customer?.username || '';
	return {
		customer: customer || null,
		customerName: name,
		phoneNumber: phone,
		customerId: customer?.id ?? null,
		isGuest: false,
	};
};

// El pedido se guarda por cliente. Los invitados no tienen pedidos guardados: no pueden levantar pedidos.
const persistActiveOrder = (state) => {
	if (!state.customerId) return;
	saveActiveOrder(state.customerId, {
		orderData: state.orderData ?? null,
		activeOrderId: state.activeOrderId ?? null,
		orderEndTime: state.orderEndTime ?? null,
		customerName: state.customerName ?? '',
		phoneNumber: state.phoneNumber ?? '',
		successNotified: state.successNotified ?? false,
		orderStatus: state.orderStatus ?? null,
	});
};

export const useCartStore = create((set, get) => ({
	cartOpen: false,
	setCartOpen: (open) => set({ cartOpen: open }),
	// Registro global de modales/overlays abiertos. Sirve para que elementos
	// flotantes (timer/historial) se oculten cuando cualquier modal tome la
	// pantalla, sin importar en qué componente viva ese modal.
	openOverlays: {},
	registerOverlay: (id) => {
		if (!id) return;
		set((state) => {
			if (state.openOverlays[id]) return state;
			return { openOverlays: { ...state.openOverlays, [id]: true } };
		});
	},
	unregisterOverlay: (id) => {
		if (!id) return;
		set((state) => {
			if (!state.openOverlays[id]) return state;
			const next = { ...state.openOverlays };
			delete next[id];
			return { openOverlays: next };
		});
	},
	cart: [],
	cartTotal: 0,
	// Oferta (código de tienda) escrita en la pantalla de pago. Se valida con preview y el canje
	// (redeem-code) solo ocurre al levantar el pedido.
	pendingOffer: null,
	setPendingOffer: (offer) => set({ pendingOffer: offer }),
	clearPendingOffer: () => set({ pendingOffer: null }),
	// Modal de destacados: se muestra una vez por sesión del cliente; la estrella del footer lo vuelve a abrir.
	estelaresShown: false,
	markEstelaresShown: () => set({ estelaresShown: true }),
	// Intención de autenticación pedida desde el carrito: 'register' o 'login'. App la consume.
	authIntent: null,
	clearAuthIntent: () => set({ authIntent: null }),
	// Reglas del programa de puntos (GET /points-config). Global: no pertenece a ningún cliente.
	pointsConfig: null,
	fetchPointsConfig: async () => {
		try {
			set({ pointsConfig: await loadPointsConfig() });
		} catch (error) {
			console.error('Error al cargar la configuración de puntos:', error);
		}
	},
	// Vuelve a leer el cliente para tener points_balance al día (tras cobrar o al abrir la wallet).
	refreshCustomer: async () => {
		const { customerId, isGuest } = get();
		if (isGuest || !customerId) return null;
		try {
			const fresh = await fetchCustomerById(customerId);
			if (get().customerId !== customerId) return null;
			get().setCustomer({ ...get().customer, ...fresh });
			return fresh;
		} catch (error) {
			console.error('Error al actualizar el cliente:', error);
			return null;
		}
	},
	// Estados para el modal de éxito
	showSuccess: false,
	showHistory: false,
	openHistory: () => set({ showHistory: true }),
	closeHistory: () => set({ showHistory: false }),
	salesHistory: null,
	salesHistoryLoading: false,
	historyExhausted: false,
	fetchSalesHistory: async ({ limit = 100, offset = 0 } = {}) => {
		const { customerId, isGuest } = get();
		if (isGuest || !customerId) {
			set({ salesHistory: null, salesHistoryLoading: false, historyExhausted: false });
			return null;
		}
		set({ salesHistoryLoading: true });
		try {
			const data = await getCustomerSalesHistory(customerId, { limit, offset });
			// Si mientras esperábamos cambió el cliente, la respuesta ya no le pertenece.
			if (get().customerId !== customerId) return null;
			const exhausted = data.history.length < limit || offset + data.history.length >= data.total_sales;
			if (offset === 0 || !get().salesHistory) {
				set({ salesHistory: data, historyExhausted: exhausted });
			} else {
				set({
					salesHistory: {
						...data,
						history: [...(get().salesHistory?.history || []), ...data.history],
						offset: 0,
						limit: get().salesHistory?.history?.length || data.limit,
					},
					historyExhausted: exhausted,
				});
			}
			return get().salesHistory;
		} catch (error) {
			console.error('Error al cargar el historial de ventas:', error);
			return get().salesHistory;
		} finally {
			if (get().customerId === customerId) set({ salesHistoryLoading: false });
		}
	},
	orderData: null,
	customerName: '',
	phoneNumber: '',
	customerId: null,
	customer: null,
	isGuest: false,
	orderEndTime: null,
	activeOrderId: null,
	// Estado real del pedido en Nebula: pending, in_progress, completed o cancelled.
	orderStatus: null,
	prepMinutes: null,
	successNotified: false,
	setOrderEndTime: (time) => {
		set({ orderEndTime: time });
		persistActiveOrder(get());
	},
	setOrderStatus: (status) => {
		set({ orderStatus: status });
		persistActiveOrder(get());
	},
	// Tiempo de preparación de la tienda, en minutos. Se consulta una vez y se reutiliza.
	loadPreparationMinutes: async () => {
		if (get().prepMinutes) return get().prepMinutes;
		try {
			const response = await fetch(PREPARATION_URL);
			const data = await response.json();
			const minutes = parseInt(data?.data?.preparation_time, 10) || DEFAULT_PREPARATION_MINUTES;
			set({ prepMinutes: minutes });
			return minutes;
		} catch (error) {
			console.error('Error al consultar el tiempo de preparación:', error);
			return DEFAULT_PREPARATION_MINUTES;
		}
	},
	// Consulta el pedido activo en Nebula. El reloj arranca solo cuando la tienda lo acepta (in_progress).
	syncActiveOrder: async () => {
		const { activeOrderId, orderStatus: status, customerId } = get();
		if (!activeOrderId || !customerId || !Number.isFinite(Number(activeOrderId))) return;
		if (status === 'completed' || status === 'cancelled') return;

		try {
			const sale = await getSale(activeOrderId);
			if (get().activeOrderId !== activeOrderId || get().customerId !== customerId) return;

			const nextStatus = sale?.status ?? 'pending';
			if (nextStatus === 'cancelled') {
				get().clearActiveOrder();
				return;
			}

			if (nextStatus === 'in_progress' && !get().orderEndTime) {
				const minutes = await get().loadPreparationMinutes();
				get().setOrderEndTime(Date.now() + minutes * 60 * 1000);
			}

			if (nextStatus !== get().orderStatus) get().setOrderStatus(nextStatus);
		} catch (error) {
			console.error('Error al sincronizar el pedido:', error);
		}
	},
	// Estado para el status de la tienda
	storeOpen: true,
	setStoreOpen: (open) => set({ storeOpen: open }),
	setShowSuccess: (show) => set({ showSuccess: show }),
	setOrderData: (data) => {
		set({ orderData: data });
		persistActiveOrder(get());
	},
	setActiveOrder: (data) => {
		const activeOrderId = data?.saleId ?? data?.id ?? data?.orderCode ?? null;
		// Un pedido nuevo entra como pendiente: la tienda aún no lo acepta y el reloj no ha arrancado.
		set({ orderData: data, activeOrderId, orderStatus: 'pending', orderEndTime: null, showSuccess: true, successNotified: false });
		persistActiveOrder(get());
	},
	closeSuccess: () => set({ showSuccess: false }),
	setSuccessNotified: (value) => {
		set({ successNotified: value });
		persistActiveOrder(get());
	},
	// Recupera solo el pedido del cliente que tiene la sesión abierta.
	restoreActiveOrder: () => {
		const { customerId } = get();
		if (!customerId) return false;
		const saved = loadActiveOrder(customerId);
		if (!saved || (saved.customerId && saved.customerId !== customerId)) return false;
		const current = get();
		set({
			orderData: saved.orderData ?? saved,
			activeOrderId: saved.activeOrderId ?? saved.saleId ?? saved.id ?? saved.orderCode ?? null,
			orderEndTime: saved.orderEndTime ?? null,
			orderStatus: saved.orderStatus ?? null,
			customerName: saved.customerName || current.customerName,
			phoneNumber: saved.phoneNumber || current.phoneNumber,
			successNotified: saved.successNotified ?? true,
		});
		return true;
	},
	clearActiveOrder: () => {
		const { customerId } = get();
		if (customerId) clearActiveOrderStorage(customerId);
		set({
			orderData: null,
			activeOrderId: null,
			orderEndTime: null,
			orderStatus: null,
			showSuccess: false,
			successNotified: false,
		});
	},
	setCustomerName: (name) => set({ customerName: name }),
	setPhoneNumber: (phone) => set({ phoneNumber: phone }),
	setCustomerId: (customerId) => set({ customerId }),
	// Limpia la sesión anterior antes de abrir la nueva. El carrito solo se conserva si venía de un
	// invitado (que todavía no tenía cuenta); el de otro cliente nunca pasa a la siguiente sesión.
	resetUserState: ({ keepCart = false } = {}) => {
		const cart = keepCart ? get().cart : [];
		const cartTotal = keepCart ? get().cartTotal : 0;
		set({ ...userStateDefaults(), cart, cartTotal });
	},
	setCustomer: (customer) => {
		if (!customer?.id) return;
		const sameCustomer = get().customerId === customer.id;
		if (!sameCustomer) get().resetUserState({ keepCart: get().customerId === null });
		sessionStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
		sessionStorage.removeItem(GUEST_KEY);
		set(sessionCustomer(customer));
		if (!sameCustomer) get().restoreActiveOrder();
	},
	setGuest: () => {
		sessionStorage.setItem(GUEST_KEY, '1');
		sessionStorage.removeItem(CUSTOMER_KEY);
		get().resetUserState({ keepCart: get().customerId === null });
		set({ isGuest: true });
	},
	// Pasa de invitado (o de la pantalla de acceso) a inicio de sesión o registro. Conserva el carrito.
	goToLogin: (intent) => {
		sessionStorage.removeItem(GUEST_KEY);
		get().resetUserState({ keepCart: get().customerId === null });
		set({ authIntent: intent });
	},
	addToCart: (item) => {
		const cart = get().cart;

		const variantStr = item.variants && item.variants.length > 0
			? JSON.stringify([...item.variants].sort((a, b) => a.option.localeCompare(b.option)))
			: '';
		const baseId = `${item.id}${variantStr ? '_' + variantStr : ''}`;

		const variantsPrice = (item.variants || []).reduce((sum, v) => sum + (v.price || 0), 0);
		const finalPrice = Number(item.price) + variantsPrice;
		const units = Math.max(1, Number(item.qty) || 1);

		// Cada artículo se levanta como una tarjeta única; nunca se agrupan.
		const newItems = Array.from({ length: units }, (_, index) => ({
			...item,
			cartItemId: `${baseId}_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 7)}`,
			finalPrice,
			qty: 1,
		}));

		const newCart = [...cart, ...newItems];
		const total = newCart.reduce((sum, i) => sum + i.finalPrice * i.qty, 0);
		set({ cart: newCart, cartTotal: total });
	},
	updateQty: (cartItemId, delta) => {
		const cart = get().cart
			.map(item => item.cartItemId === cartItemId ? { ...item, qty: Math.max(1, item.qty + delta) } : item)
			.filter(item => item.qty > 0);
		const total = cart.reduce((sum, i) => sum + i.finalPrice * i.qty, 0);
		set({ cart, cartTotal: total });
	},
	removeFromCart: (cartItemId) => {
		const cart = get().cart.filter(item => item.cartItemId !== cartItemId);
		const total = cart.reduce((sum, i) => sum + i.finalPrice * i.qty, 0);
		set({ cart, cartTotal: total });
	},
	clearCart: () => {
		set({ cart: [], cartTotal: 0 });
	},
	// Regalo de una tarjeta sorpresa: una línea de $0 que se cobra como descuento total al levantar el pedido.
	addRewardToCart: ({ rewardKey, item, rewardExpiresAt }) => {
		const cart = get().cart;
		if (cart.some(line => line.rewardKey === rewardKey)) return;
		const line = {
			id: item.id,
			name: item.name,
			img: item.img,
			price: 0,
			finalPrice: 0,
			rewardValue: Number(item.price) || 0,
			qty: 1,
			variants: [],
			cartItemId: `reward_${rewardKey}`,
			isReward: true,
			rewardKey,
			rewardExpiresAt,
		};
		const newCart = [...cart, line];
		set({ cart: newCart, cartTotal: newCart.reduce((sum, i) => sum + i.finalPrice * i.qty, 0) });
	},
	// Session management helpers
	initializeFromSession: () => {
		const raw = sessionStorage.getItem(CUSTOMER_KEY);
		if (raw) {
			try {
				const customer = JSON.parse(raw);
				if (customer?.id) {
					set(sessionCustomer(customer));
					return true;
				}
			} catch (_) {
				sessionStorage.removeItem(CUSTOMER_KEY);
			}
		}
		if (sessionStorage.getItem(GUEST_KEY) === '1') {
			set({ customer: null, customerName: '', phoneNumber: '', customerId: null, isGuest: true });
			return true;
		}
		return false;
	},
	clearSession: () => {
		sessionStorage.removeItem(CUSTOMER_KEY);
		sessionStorage.removeItem(GUEST_KEY);
		sessionStorage.removeItem('kikoi_phone');
		sessionStorage.removeItem('kikoi_customer_name');
		get().resetUserState({ keepCart: false });
	},
}));
