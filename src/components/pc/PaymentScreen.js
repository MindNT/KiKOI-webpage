import React, { useEffect, useRef, useState } from 'react';
import WhiteRoundedReturn from '../../utils/WhiteRoundedReturn';
import {
	addSaleItem,
	checkoutSale,
	createSale,
	getSale,
	meetsMinPointsToRedeem,
	pointsCostFor,
	pointsEarnedFor,
	previewDiscountCode,
	recalculateSale,
	redeemDiscountCode,
	SALE_TYPE_BY_ORDER_TYPE,
	updateSale,
} from '../../utils/nebulaApi';
import { rewardBlockMessage } from '../../utils/membershipRewards';
import { createOrderTicketBlob } from '../../utils/orderTicket';
import { useCartStore } from '../../cartStore';
import { useOverlayRegistration } from '../../utils/useOverlayRegistration';

// Cada paso se marca al completarse: un reintento continúa donde falló y nunca
// vuelve a enviar líneas ni a canjear un código ya aplicado a la venta.
const initialProgress = () => ({ saleId: null, linesAdded: 0, redeemed: false, calculated: false });

const EMPTY_OFFER_STATE = { status: 'idle', addedItems: [], discountAmount: 0, error: '' };

const sectionLabel = {
	fontFamily: 'Inter',
	fontSize: 11,
	fontWeight: 700,
	letterSpacing: '0.06em',
	textTransform: 'uppercase',
	color: '#6E6E73',
	margin: '0 0 10px',
};

const Card = ({ children, style }) => (
	<div className="p-5" style={{ background: '#FFFFFF', borderRadius: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.12)', ...style }}>
		{children}
	</div>
);

const Row = ({ label, value, accent = false, strong = false }) => (
	<div className="flex justify-between items-center gap-3 mb-2">
		<span style={{ fontFamily: 'Inter', fontSize: strong ? 15 : 13, fontWeight: strong ? 700 : 400, color: accent ? '#006675' : strong ? '#1D1D1F' : '#6E6E73' }}>
			{label}
		</span>
		<span style={{ fontFamily: 'Inter', fontSize: strong ? 20 : 13, fontWeight: 700, color: accent ? '#006675' : '#1D1D1F', fontVariantNumeric: 'tabular-nums' }}>
			{value}
		</span>
	</div>
);

const PaymentOptionButton = ({ active, disabled, onClick, label, hint }) => (
	<button
		onClick={onClick}
		disabled={disabled}
		className="flex-1 min-w-0 flex flex-col items-start justify-center gap-0.5 py-3 px-3 active:scale-95 transition-transform disabled:opacity-50"
		style={{ background: active ? '#006675' : '#F5F5F7', borderRadius: 16, border: 'none' }}
	>
		<span style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 700, color: active ? '#FFFFFF' : '#1D1D1F' }}>
			{label}
		</span>
		<span style={{ fontFamily: 'Inter', fontSize: 11, color: active ? 'rgba(255,255,255,0.85)' : '#6E6E73', lineHeight: 1.3 }}>
			{hint}
		</span>
	</button>
);

const OfferSummary = ({ offer, state, onRemove }) => (
	<div>
		<div className="flex items-start justify-between gap-2">
			<div className="min-w-0">
				<p style={{ fontFamily: 'Inter', fontSize: 15, fontWeight: 700, color: '#1D1D1F', margin: 0 }}>{offer.name}</p>
				<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: '2px 0 0' }}>Código aplicado</p>
			</div>
			<button
				onClick={onRemove}
				className="flex-shrink-0 active:scale-95 transition-transform"
				style={{ fontFamily: 'Inter', fontSize: 12, fontWeight: 600, color: '#006675', background: 'transparent', border: 'none' }}
			>
				Quitar
			</button>
		</div>

		{state.status === 'idle' && (
			<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: '10px 0 0' }}>Agrega productos para validar tu código.</p>
		)}
		{state.status === 'loading' && (
			<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: '10px 0 0' }}>Validando tu código...</p>
		)}
		{state.status === 'error' && (
			<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#1D1D1F', lineHeight: 1.4, margin: '10px 0 0' }}>{state.error}</p>
		)}
		{state.status === 'ready' && (
			<div className="mt-3">
				{state.addedItems.map(line => (
					<div key={line.itemId} className="flex justify-between gap-3 mb-2">
						<span style={{ fontFamily: 'Inter', fontSize: 13, color: '#1D1D1F' }}>
							{line.quantity}x {line.name}
							<span style={{ color: '#6E6E73' }}> · incluido en tu código</span>
						</span>
						<span style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 600, color: '#1D1D1F', fontVariantNumeric: 'tabular-nums' }}>
							${(line.price * line.quantity).toFixed(2)}
						</span>
					</div>
				))}
				<div className="flex justify-between gap-3">
					<span style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 600, color: '#006675' }}>Descuento</span>
					<span style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 700, color: '#006675', fontVariantNumeric: 'tabular-nums' }}>
						-${state.discountAmount.toFixed(2)}
					</span>
				</div>
			</div>
		)}
	</div>
);

const PaymentScreen = ({ cart, orderType, deliveryLocation, addressString = '', envioCost = 0, onBack, onSuccess }) => {
	useOverlayRegistration(true);
	const customer = useCartStore(state => state.customer);
	const customerId = useCartStore(state => state.customerId);
	const isGuest = useCartStore(state => state.isGuest);
	const phoneNumber = useCartStore(state => state.phoneNumber);
	const pendingOffer = useCartStore(state => state.pendingOffer);
	const setPendingOffer = useCartStore(state => state.setPendingOffer);
	const clearPendingOffer = useCartStore(state => state.clearPendingOffer);
	const pointsConfig = useCartStore(state => state.pointsConfig);

	const [processing, setProcessing] = useState(false);
	const [error, setError] = useState('');
	const [paymentMethod, setPaymentMethod] = useState('branch');
	const [manualCode, setManualCode] = useState('');
	const [offerState, setOfferState] = useState(EMPTY_OFFER_STATE);
	// Contrato "levantar pedido pendiente": NO se envía payment_method ni status.
	const saleProgress = useRef(initialProgress());

	const saleType = SALE_TYPE_BY_ORDER_TYPE[orderType] || 'in_store';
	const shipping = Number(envioCost) || 0;
	// Solo un cliente con cuenta puede levantar un pedido: el seguimiento y la entrega dependen de ello.
	const resolved = Boolean(customerId) && !isGuest;
	const hasReward = cart.some(item => item.isReward);
	const purchasableCount = cart.filter(item => !item.isReward).length;
	const cartSubtotal = cart.reduce((sum, item) => sum + Number(item.finalPrice || item.price) * (item.qty || 1), 0);
	const itemCount = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
	const blockMessage = rewardBlockMessage(cart, orderType);

	// Vista previa del código: no toca la venta. El canje real (redeem-code) ocurre al levantar el pedido.
	useEffect(() => {
		if (!pendingOffer || !customerId || purchasableCount === 0) {
			setOfferState(EMPTY_OFFER_STATE);
			return undefined;
		}

		let cancelled = false;
		setOfferState({ ...EMPTY_OFFER_STATE, status: 'loading' });

		previewDiscountCode({
			code: pendingOffer.code,
			saleType,
			customerId,
			items: cart.filter(item => !item.isReward).map(item => ({
				itemId: item.id,
				quantity: 1,
				unitPrice: item.price,
				variantsCost: Math.max(0, (Number(item.finalPrice) || Number(item.price)) - Number(item.price)),
			})),
		})
			.then(preview => {
				if (cancelled) return;
				setOfferState({
					status: 'ready',
					addedItems: preview.addedItems,
					discountAmount: preview.discountAmount,
					error: '',
				});
			})
			.catch(err => {
				if (cancelled) return;
				setOfferState({ ...EMPTY_OFFER_STATE, status: 'error', error: err.message || 'No se pudo aplicar el código.' });
			});

		return () => { cancelled = true; };
	}, [pendingOffer, customerId, saleType, cart, purchasableCount]);

	const offerReady = Boolean(pendingOffer) && offerState.status === 'ready';
	const offerLines = offerReady ? offerState.addedItems : [];
	const offerAddedTotal = offerLines.reduce((sum, line) => sum + line.price * line.quantity, 0);
	const offerDiscount = offerReady ? offerState.discountAmount : 0;
	const subtotal = cartSubtotal + offerAddedTotal;
	const payable = Math.max(0, subtotal - offerDiscount);
	const total = payable + shipping;

	// Puntos: el saldo mínimo es un umbral; el costo es ceil(total / point_value).
	const pointsEligible = Boolean(customerId) && !isGuest && Boolean(pointsConfig?.isActive);
	const pointsBalance = Number(customer?.points_balance) || 0;
	const pointsMin = pointsConfig?.minPointsToRedeem || 0;
	const pointsCost = pointsEligible ? pointsCostFor(payable, pointsConfig) : 0;
	const pointsPending = Boolean(pendingOffer) && !offerReady;
	const pointsBlockedReason = orderType === 'Domicilio'
		? 'No aplica a envíos'
		: hasReward
			? 'Tu regalo se paga en sucursal'
			: pointsPending
				? 'Validando tu código...'
				: !meetsMinPointsToRedeem(pointsBalance, pointsConfig)
					? `Necesitas al menos ${pointsMin} pts`
					: pointsBalance < pointsCost
						? `Te faltan ${pointsCost - pointsBalance} pts`
						: '';
	const canPayWithPoints = pointsEligible && !pointsBlockedReason;
	const usingPoints = paymentMethod === 'points' && canPayWithPoints;
	const pointsEarned = pointsEarnedFor(total, pointsConfig);

	useEffect(() => {
		if (paymentMethod === 'points' && !canPayWithPoints) setPaymentMethod('branch');
	}, [paymentMethod, canPayWithPoints]);

	const applyManualCode = () => {
		const code = manualCode.trim().toUpperCase();
		if (!code || pendingOffer || !customerId) return;
		setPendingOffer({ code, name: code, manual: true });
		setManualCode('');
	};

	// Ticket + callback de éxito. Lo comparten el flujo pendiente (sucursal) y el de puntos.
	const emitOrderSuccess = async (finalSale, saleId, shippingCost) => {
		// `subtotal` es lo que ve el cliente por los productos; el
		// `total_amount` de Nebula queda reservado para el desglose del POS.
		const offerItems = offerReady
			? offerState.addedItems.map(line => ({
				id: line.itemId,
				name: line.name,
				qty: line.quantity,
				price: line.price,
				finalPrice: line.price,
				variants: [],
			}))
			: [];
		const saleItems = [...cart, ...offerItems];
		const offerSubtotal = offerItems.reduce((sum, item) => sum + item.finalPrice * item.qty, 0);
		const finalSubtotal = Number(finalSale?.subtotal ?? cartSubtotal + offerSubtotal);
		const discount = offerReady ? Number(finalSale?.discount_amount ?? offerState.discountAmount ?? 0) : 0;
		const finalTotal = Math.max(0, finalSubtotal - discount) + shippingCost;

		// Ticket de cliente generado en web: coincide con lo que ve el usuario.
		const ticketBlob = await createOrderTicketBlob({
			orderCode: finalSale?.code_order,
			customerName: customer?.name,
			orderType,
			items: saleItems,
			subtotal: finalSubtotal,
			discountAmount: discount,
			envioCost: shippingCost,
			totalAmount: finalTotal,
		});
		const ticketUrl = URL.createObjectURL(ticketBlob);

		onSuccess({
			...finalSale,
			saleId,
			orderCode: finalSale?.code_order,
			subtotal: finalSubtotal,
			discountAmount: discount,
			totalAmount: finalTotal,
			phoneNumber,
			cartItems: saleItems,
			itemsCount: saleItems.length,
			orderType,
			addressString,
			deliveryLocation,
			envioCost: shippingCost,
			ticketUrl,
			paidWithPoints: usingPoints,
			pointsRedeemed: Number(finalSale?.points_redeemed ?? (usingPoints ? pointsCost : 0)),
		});
	};

	// Pago con puntos: una sola llamada atómica a /sales/checkout (sin envío, el backend no lo permite).
	const handlePointsConfirm = async () => {
		if (!customerId) {
			setError('Inicia sesión con tu cuenta para pagar con puntos.');
			return;
		}
		setProcessing(true);
		setError('');
		try {
			const finalSale = await checkoutSale({
				saleType,
				customerId,
				paymentMethod: 'points',
				discountCode: offerReady ? pendingOffer.code : null,
				items: cart.map(item => ({
					itemId: item.id,
					quantity: item.qty || 1,
					variantOptionIds: (item.variants || []).map(variant => variant.optionId).filter(Boolean),
				})),
			});
			if (!finalSale?.id) throw new Error('No se pudo registrar el pago con puntos.');
			await emitOrderSuccess(finalSale, finalSale.id, 0);
		} catch (err) {
			setError(err.message || 'No se pudo pagar con puntos.');
		} finally {
			setProcessing(false);
		}
	};

	// Pago en sucursal: la venta queda pendiente y el barista la cobra.
	const handleBranchConfirm = async () => {
		setProcessing(true);
		setError('');
		const progress = saleProgress.current;

		try {
			// 1. POST /sales -> el default en BD es status=pending, payment_method=pending.
			if (!progress.saleId) {
				const sale = await createSale({
					saleType,
					customerId: customerId ?? null,
					deliveryLocationId: orderType === 'Domicilio' ? deliveryLocation?.id : null,
				});
				if (!sale?.id) throw new Error('No se pudo crear la venta.');
				progress.saleId = sale.id;
			}

			// 2. POST /sales/{id}/items -> una vez por línea del carrito. Las unidades
			// del código NO se envían aquí: el canje las agrega en el paso 3.
			for (let index = progress.linesAdded; index < cart.length; index += 1) {
				const item = cart[index];
				await addSaleItem(progress.saleId, {
					itemId: item.id,
					quantity: item.qty || 1,
					variantOptionIds: (item.variants || [])
						.map(variant => variant.optionId)
						.filter(Boolean),
					// El regalo de membresía se registra con descuento igual a su precio: la línea queda en $0.
					discountAmount: item.isReward ? Number(item.rewardValue) || 0 : 0,
					notes: null,
				});
				progress.linesAdded = index + 1;
			}

			// 3. POST /sales/{id}/redeem-code -> una sola vez por venta.
			if (offerReady && !progress.redeemed) {
				await redeemDiscountCode(progress.saleId, pendingOffer.code);
				progress.redeemed = true;
			}

			// 4. Datos de entrega/ubicación para el POS, antes del recalculate.
			const saleDetails = {};
			if (orderType === 'Domicilio') {
				saleDetails.delivery_address = addressString || null;
				saleDetails.delivery_notes = addressString || null;
				saleDetails.delivery_location_id = deliveryLocation?.id ?? null;
				saleDetails.delivery_location_name = deliveryLocation?.name || null;
				saleDetails.delivery_cost = shipping;
			}
			if (orderType === 'PickUp') {
				saleDetails.pickup_name = customer?.name || null;
			}
			if (shipping > 0) {
				const zone = deliveryLocation?.name ? ` (${deliveryLocation.name})` : '';
				saleDetails.notes = `Costo de envío${zone}: $${shipping.toFixed(2)}`;
			}
			if (Object.keys(saleDetails).length) {
				await updateSale(progress.saleId, saleDetails);
			}

			// 5. POST /sales/{id}/recalculate -> Nebula guarda el desglose fiscal para el POS.
			if (!progress.calculated) {
				await recalculateSale(progress.saleId);
				progress.calculated = true;
			}

			const finalSale = await getSale(progress.saleId);
			await emitOrderSuccess(finalSale, progress.saleId, shipping);
		} catch (err) {
			setError(err.message || 'No se pudo levantar la orden.');
		} finally {
			setProcessing(false);
		}
	};

	const handleConfirm = () => {
		if (!resolved) {
			setError('Inicia sesión para continuar.');
			return;
		}
		if (orderType === 'Domicilio' && !deliveryLocation?.id) {
			setError('Selecciona una ubicación de entrega para continuar.');
			return;
		}
		if (usingPoints) {
			handlePointsConfirm();
			return;
		}
		handleBranchConfirm();
	};

	const confirmDisabled = processing || !resolved || (pendingOffer && !offerReady) || Boolean(blockMessage);

	return (
		<div
			className="fixed inset-0 z-[120] flex flex-col"
			style={{ background: '#006675', animation: 'paymentSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
		>
			<style>{`
				@keyframes paymentSlideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
			`}</style>

			<div className="w-full max-w-[640px] mx-auto h-full flex flex-col">
				<div className="flex-shrink-0 px-6 pt-6 pb-4">
					<WhiteRoundedReturn onClick={() => { if (!processing) onBack(); }} />
					<p style={{ fontFamily: 'Inter', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#E6F0F1', margin: '18px 0 4px' }}>
						Último paso
					</p>
					<h1 style={{ fontFamily: 'Inter', fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', color: '#FFFFFF', margin: 0 }}>
						Pago
					</h1>
				</div>

				<div className="flex-1 overflow-y-auto px-6 pb-6 flex flex-col gap-4">
					<Card>
						<p style={sectionLabel}>Tu pedido · {itemCount} {itemCount === 1 ? 'artículo' : 'artículos'}</p>
						<Row label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
						{offerDiscount > 0 && <Row label="Descuento" value={`-$${offerDiscount.toFixed(2)}`} accent />}
						{shipping > 0 && <Row label={`Envío${deliveryLocation?.name ? ` · ${deliveryLocation.name}` : ''}`} value={`$${shipping.toFixed(2)}`} />}
						{hasReward && <Row label="Regalo de membresía" value="$0.00" accent />}
						<div className="mt-3 pt-3" style={{ borderTop: '1px solid #F5F5F7' }}>
							{usingPoints ? (
								<Row label="Total en puntos" value={`${pointsCost} pts`} accent strong />
							) : (
								<Row label="Total" value={`$${total.toFixed(2)}`} accent strong />
							)}
							{!usingPoints && pointsEligible && pointsEarned > 0 && (
								<p style={{ fontFamily: 'Inter', fontSize: 12, fontWeight: 600, color: '#006675', margin: 0 }}>
									Ganarás {pointsEarned} KiKOI {pointsEarned === 1 ? 'Point' : 'Points'} al pagar en sucursal
								</p>
							)}
						</div>
					</Card>

					<Card>
						<p style={sectionLabel}>Código de descuento</p>
						{pendingOffer ? (
							<OfferSummary offer={pendingOffer} state={offerState} onRemove={clearPendingOffer} />
						) : !customerId || isGuest ? (
							<p style={{ fontFamily: 'Inter', fontSize: 13, color: '#6E6E73', margin: 0, lineHeight: 1.4 }}>
								Regístrate para canjear códigos de descuento.
							</p>
						) : (
							<div className="flex gap-2">
								<input
									value={manualCode}
									onChange={(event) => setManualCode(event.target.value.toUpperCase())}
									onKeyDown={(event) => { if (event.key === 'Enter') applyManualCode(); }}
									placeholder="Ej. CAFE20"
									autoCapitalize="characters"
									className="flex-1 min-w-0 h-11 px-4 outline-none"
									style={{ background: '#F5F5F7', borderRadius: 14, fontFamily: 'Inter', fontSize: 14, color: '#1D1D1F', letterSpacing: '0.04em' }}
								/>
								<button
									onClick={applyManualCode}
									disabled={!manualCode.trim()}
									className="px-5 h-11 flex-shrink-0 text-white font-semibold text-[13px] active:scale-95 transition-transform disabled:opacity-50"
									style={{ background: '#006675', borderRadius: 9999 }}
								>
									Aplicar
								</button>
							</div>
						)}
					</Card>

					{pointsEligible && (
						<Card>
							<p style={sectionLabel}>Forma de pago</p>
							<div className="flex gap-2">
								<PaymentOptionButton
									active={!usingPoints}
									onClick={() => setPaymentMethod('branch')}
									label="En sucursal"
									hint="Efectivo o tarjeta"
								/>
								<PaymentOptionButton
									active={usingPoints}
									disabled={!canPayWithPoints}
									onClick={() => setPaymentMethod('points')}
									label="KiKOI Points"
									hint={canPayWithPoints ? `${pointsCost} pts · tienes ${pointsBalance}` : pointsBlockedReason}
								/>
							</div>
							<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: '12px 0 0', lineHeight: 1.4 }}>
								{usingPoints
									? `Se descontarán ${pointsCost} KiKOI Points al confirmar. Muestra tu número de pedido en barra para recoger tu orden.`
									: 'Tu orden queda levantada. Muestra tu número de pedido en barra para pagar y recoger.'}
							</p>
						</Card>
					)}

					{!pointsEligible && (
						<Card>
							<p style={sectionLabel}>Forma de pago</p>
							<p style={{ fontFamily: 'Inter', fontSize: 13, lineHeight: 1.45, color: '#1D1D1F', margin: 0 }}>
								Pagarás en el punto de venta. Muestra tu número de pedido en barra.
							</p>
						</Card>
					)}

					{blockMessage && (
						<div className="p-4" style={{ background: '#FFFFFF', borderRadius: 16 }}>
							<p style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 600, color: '#006675', margin: 0, lineHeight: 1.4 }}>{blockMessage}</p>
						</div>
					)}

					{error && (
						<div className="p-4" style={{ background: '#FFFFFF', borderRadius: 16 }}>
							<p style={{ fontFamily: 'Inter', fontSize: 13, color: '#1D1D1F', margin: 0, lineHeight: 1.4 }}>{error}</p>
						</div>
					)}
				</div>

				<div className="flex-shrink-0 px-6 pt-4 pb-8" style={{ background: '#FFFFFF', borderRadius: '28px 28px 0 0', boxShadow: '0 -8px 28px rgba(0,0,0,0.12)' }}>
					<div className="flex items-center justify-between gap-4">
						<div>
							<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: '0 0 2px' }}>
								{usingPoints ? 'Total en puntos' : 'Total'}
							</p>
							<p style={{ fontFamily: 'Inter', fontSize: 26, fontWeight: 800, color: '#006675', lineHeight: 1, margin: 0, fontVariantNumeric: 'tabular-nums' }}>
								{usingPoints ? `${pointsCost} pts` : `$${total.toFixed(2)}`}
							</p>
						</div>
						<button
							onClick={handleConfirm}
							disabled={confirmDisabled}
							className="flex-1 h-12 text-white font-semibold text-[15px] active:scale-[0.97] transition-transform disabled:opacity-50"
							style={{ background: '#006675', borderRadius: 9999 }}
						>
							{processing
								? (usingPoints ? 'Pagando...' : 'Levantando orden...')
								: (usingPoints ? 'Pagar con puntos' : 'Levantar orden')}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default PaymentScreen;
