import { rewardPoolMaxPrice, rewardValidDays } from '../config/membership';
import { fetchNebulaMenu } from './nebulaApi';

// Tarjetas sorpresa de la membresía.
// ATENCIÓN: el registro de cada tarjeta vive en localStorage. Es provisional: el backend debe
// elegir el producto, guardar el canje y validar la ventana (ver PROPUESTA_MEMBRESIA.md, sección 7).
// Mientras tanto, borrar el almacenamiento permitiría volver a descubrir la tarjeta.

const STORAGE_PREFIX = 'kikoi_reward:';
const DAY_MS = 24 * 60 * 60 * 1000;

export const REWARD_WINDOW_MS = rewardValidDays * DAY_MS;

// Mes en zona de Mérida (YYYY-MM), para que la tarjeta pertenezca al mes en que se alcanzó el nivel.
export const monthKeyOf = (time) => new Date(time)
	.toLocaleDateString('sv-SE', { timeZone: 'America/Merida' })
	.slice(0, 7);

export const rewardKeyFor = (customerId, reachedAt, level) =>
	`${customerId}:${monthKeyOf(reachedAt)}:${level}`;

// Origen de los premios descubiertos. Los registros de otro origen (catálogo anterior) no vigentes se descartan.
const REWARD_SOURCE = 'nebula-menu';

export const loadRewardRecord = (key) => {
	try {
		const record = JSON.parse(localStorage.getItem(STORAGE_PREFIX + key));
		if (!record) return null;
		if (record.status === 'redeemed' || record.source === REWARD_SOURCE) return record;
		return null;
	} catch (_) {
		return null;
	}
};

export const saveRewardRecord = (key, record) => {
	localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(record));
	return record;
};

// Premios: productos de las pantallas Bebidas y Alimentos (mismo catálogo Nebula que ven los clientes).
// Solo se regala el producto: no se eligen variantes. Los productos con variantes obligatorias se
// excluyen, porque la línea gratis no tiene forma de pedir esas opciones.
const REWARD_MENU_TYPES = ['bebidas', 'alimentos'];

const fetchRewardCandidates = async () => {
	const menus = await Promise.all(REWARD_MENU_TYPES.map(type => fetchNebulaMenu(type)));
	const byId = new Map();
	menus.flat().forEach(category => {
		(category.products || []).forEach(product => {
			const hasRequiredVariants = (product.variant_groups || []).some(group => group.is_required);
			if (hasRequiredVariants || !product.id || !product.name) return;
			byId.set(product.id, {
				id: product.id,
				name: product.name,
				price: Number(product.price) || 0,
				img: product.img_url || null,
			});
		});
	});
	return [...byId.values()];
};

// Elige el producto y lo guarda. Si la tarjeta ya fue descubierta, devuelve el mismo producto.
export const revealRewardCard = async (key) => {
	const existing = loadRewardRecord(key);
	if (existing?.item) return existing;

	const available = await fetchRewardCandidates();
	const candidates = rewardPoolMaxPrice == null
		? available
		: available.filter(item => item.price <= rewardPoolMaxPrice);
	if (!candidates.length) throw new Error('No hay productos disponibles para tu regalo hoy.');

	const item = candidates[Math.floor(Math.random() * candidates.length)];
	return saveRewardRecord(key, { status: 'revealed', source: REWARD_SOURCE, item, revealedAt: Date.now() });
};

// Motivo por el que el carrito no puede levantarse por culpa de un regalo. Vacío = sin bloqueo.
export const rewardBlockMessage = (cart, orderType) => {
	if (cart.some(item => item.isReward) && orderType === 'Domicilio') {
		return 'Tu regalo solo aplica en Sucursal o PickUp.';
	}
	if (cart.some(item => item.isReward && Date.now() > item.rewardExpiresAt)) {
		return 'Tu regalo venció. Quítalo del pedido para continuar.';
	}
	return '';
};

export const markRewardRedeemed = (key, saleId) => {
	const record = loadRewardRecord(key);
	if (!record) return null;
	return saveRewardRecord(key, { ...record, status: 'redeemed', saleId: saleId ?? null, redeemedAt: Date.now() });
};
