import { useEffect, useState } from 'react';
import { useCartStore } from '../cartStore';
import { fetchOrderById, normalizeRecoveredOrder } from './orderRecovery';

const formatTime = (seconds) => {
	if (seconds === null) return '--:--';
	const minutes = Math.floor(seconds / 60);
	const rest = seconds % 60;
	return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
};

// Etapa del pedido para el footer:
// - none: sin pedido activo (o cancelado).
// - pending: levantado, la tienda aún no lo acepta.
// - preparing: aceptado por la tienda; el reloj corre.
// - ready: el reloj llegó a cero o el pedido ya está completado.
export const useOrderTimer = () => {
	const orderEndTime = useCartStore(state => state.orderEndTime);
	const activeOrderId = useCartStore(state => state.activeOrderId);
	const orderStatus = useCartStore(state => state.orderStatus);
	const orderData = useCartStore(state => state.orderData);
	const showSuccess = useCartStore(state => state.showSuccess);
	const showHistory = useCartStore(state => state.showHistory);
	const cartOpen = useCartStore(state => state.cartOpen);
	const hasOpenOverlay = useCartStore(state => Object.keys(state.openOverlays || {}).length > 0);
	const setOrderData = useCartStore(state => state.setOrderData);
	const setShowSuccess = useCartStore(state => state.setShowSuccess);
	const [timeLeft, setTimeLeft] = useState(null);
	const [refreshing, setRefreshing] = useState(false);

	useEffect(() => {
		if (!orderEndTime) {
			setTimeLeft(null);
			return undefined;
		}

		const compute = () => {
			setTimeLeft(Math.max(0, Math.floor((orderEndTime - Date.now()) / 1000)));
		};

		compute();
		const intervalId = setInterval(compute, 1000);
		return () => clearInterval(intervalId);
	}, [orderEndTime]);

	let stage = 'none';
	if (activeOrderId || orderData) {
		if (orderStatus === 'cancelled') stage = 'none';
		else if (orderStatus === 'completed') stage = 'ready';
		else if (orderStatus === 'in_progress' && orderEndTime) stage = timeLeft > 0 ? 'preparing' : 'ready';
		else stage = 'pending';
	}

	let label = '';
	if (stage === 'preparing') label = formatTime(timeLeft);
	if (refreshing) label = '...';

	const open = async () => {
		if (activeOrderId && !orderData?.cartItems?.length) {
			setRefreshing(true);
			try {
				const remote = await fetchOrderById(activeOrderId);
				const merged = normalizeRecoveredOrder(remote, orderData || {});
				if (merged) setOrderData(merged);
			} catch (error) {
				console.error('Error al recuperar la orden:', error);
			} finally {
				setRefreshing(false);
			}
		}
		setShowSuccess(true);
	};

	return {
		hidden: showSuccess || showHistory || cartOpen || hasOpenOverlay,
		stage,
		label,
		open,
	};
};
