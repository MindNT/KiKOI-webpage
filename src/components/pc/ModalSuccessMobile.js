import React, { useCallback, useEffect, useState } from 'react';
import { useCartStore } from '../../cartStore';

const STATUS_PILL = { pending: 'Pendiente', in_progress: 'En preparación', completed: 'Listo' };

const ModalSuccessMobile = ({ isOpen, orderData, customerName, onClose }) => {
	const [preparationMessage, setPreparationMessage] = useState('');
	const orderEndTime = useCartStore(state => state.orderEndTime);
	const orderStatus = useCartStore(state => state.orderStatus) || 'pending';
	const isGuest = useCartStore(state => state.isGuest);
	const [timeLeft, setTimeLeft] = useState(null);
	const successNotified = useCartStore(state => state.successNotified);
	const setSuccessNotified = useCartStore(state => state.setSuccessNotified);

	const buildWhatsAppText = useCallback(() => {
		const itemsText = orderData?.cartItems
			? orderData.cartItems.map(item => {
				const variants = item.variants?.length
					? ` (${item.variants.map(variant => variant.option).join(' · ')})`
					: '';
				const unitPrice = item.finalPrice || item.price;
				return `- ${item.qty}x ${item.name}${variants} ($${(unitPrice * item.qty).toFixed(2)})`;
			}).join('\n')
			: '';
		const address = orderData?.addressString
			? orderData.addressString.split(', ').map(part => `- ${part}`).join('\n')
			: '';
		const customerLine = isGuest
			? ''
			: `*Nombre:* ${customerName}\n*Teléfono:* ${orderData?.phoneNumber}\n`;
		return `*NUEVO PEDIDO A DOMICILIO* 🛵\n\n*Código de Orden:* ${orderData?.orderCode}\n${customerLine}\n*Detalles del pedido:*\n${itemsText}\n\n*Costo de Envío:* $${(orderData?.envioCost || 0).toFixed(2)}\n*Total a Pagar:* $${(orderData?.totalAmount || 0).toFixed(2)}\n\n*Dirección de Entrega:*\n${address}`;
	}, [orderData, customerName, isGuest]);

	useEffect(() => {
		if (!isOpen || successNotified) return undefined;

		const audio = new Audio(`${process.env.PUBLIC_URL}/sounds/new-notification-022-370046.mp3`);
		audio.play().catch(error => console.log('Error playing sound:', error));
		setSuccessNotified(true);

		if (orderData?.orderType === 'Domicilio') {
			setTimeout(() => {
				window.open(`https://wa.me/529991779519?text=${encodeURIComponent(buildWhatsAppText())}`, '_blank');
			}, 500);
		}

		// El reloj no arranca aquí: empieza cuando la tienda acepta el pedido (ver syncActiveOrder).
		fetch('https://kikoi-management.mindnt.com.mx/settings/preparation-time')
			.then(response => response.json())
			.then(data => {
				if (data.status === 'success' && data.data?.message) setPreparationMessage(data.data.message);
			})
			.catch(error => console.error('Error fetching preparation time:', error));

		return undefined;
	}, [isOpen, successNotified, orderData, setSuccessNotified, buildWhatsAppText]);

	const counting = orderStatus === 'in_progress' && Boolean(orderEndTime);

	useEffect(() => {
		if (!isOpen || !counting) {
			setTimeLeft(null);
			return undefined;
		}

		const computeTimeLeft = () => {
			setTimeLeft(Math.max(0, Math.floor((orderEndTime - Date.now()) / 1000)));
		};

		computeTimeLeft();
		const intervalId = setInterval(computeTimeLeft, 1000);
		return () => clearInterval(intervalId);
	}, [isOpen, counting, orderEndTime]);

	// “Regresar” solo cierra esta vista. No fuerza navegación: al cerrar, el
	// usuario vuelve exactamente a la pantalla que tenía detrás (menú, wallet,
	// membresía, etc.) y el indicador del pedido queda visible.
	const handleClose = () => {
		onClose();
	};

	if (!isOpen) return null;

	const formatTime = (seconds) => {
		if (seconds === null) return '00:00';
		const minutes = Math.floor(seconds / 60);
		const rest = seconds % 60;
		return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
	};

	// El total de Nebula (`total_amount`) es para el POS; el cliente ve solo
	// subtotal + envío, que PaymentScreen guarda en `totalAmount`.
	const totalAmount = Number(orderData?.totalAmount ?? 0);

	return (
		<div className="fixed inset-0 z-[200]" style={{ background: '#006675' }}>
			<div
				className="w-full sm:max-w-[480px] mx-auto h-full flex flex-col px-6 pt-6 pb-6"
				style={{ color: '#FFFFFF' }}
			>
				<div className="flex items-center justify-between">
					<button
						onClick={handleClose}
						className="flex items-center gap-2 px-4 py-2 font-semibold text-[13px] active:scale-95 transition-transform"
						style={{ background: 'rgba(255,255,255,0.22)', color: '#FFFFFF', borderRadius: 9999 }}
					>
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
							<path d="M15 18l-6-6 6-6" />
						</svg>
						Regresar
					</button>
					<span
						className="px-3 py-1.5 font-bold text-[10px] uppercase"
						style={{ background: 'rgba(255,255,255,0.22)', borderRadius: 9999, letterSpacing: '0.06em' }}
					>
						{STATUS_PILL[orderStatus] || 'Pendiente'}
					</span>
				</div>

				<div className="flex-1 overflow-y-auto mt-5 pb-2">
					<div className="text-center">
						<div
							className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
							style={{ background: 'rgba(255,255,255,0.22)' }}
						>
							<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
								<path d="M5 13l4 4L19 7" />
							</svg>
						</div>
						<h2 style={{ fontFamily: 'Inter', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', margin: '16px 0 6px' }}>
							¡Orden confirmada!
						</h2>
						<p style={{ fontFamily: 'Inter', fontSize: 14, color: 'rgba(255,255,255,0.9)', lineHeight: 1.4, margin: 0 }}>
							{orderData?.paidWithPoints
								? `Pagaste con ${orderData?.pointsRedeemed ?? 0} KiKOI Points. Muestra este código en barra para recoger tu pedido.`
								: 'Muestra este código en barra para pagar y recoger tu pedido.'}
						</p>
						{customerName && !isGuest && (
							<p style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.85)', margin: '6px 0 0' }}>
								Gracias, {customerName}
							</p>
						)}
					</div>

					<div
						className="w-full py-7 mt-6 rounded-[28px] text-center"
						style={{ background: 'rgba(255,255,255,0.18)' }}
					>
						<p
							style={{
								fontFamily: 'Inter',
								fontSize: 11,
								fontWeight: 700,
								letterSpacing: '0.12em',
								color: 'rgba(255,255,255,0.85)',
								margin: '0 0 10px',
							}}
						>
							CÓDIGO DE ORDEN
						</p>
						<p
							style={{
								fontFamily: 'Inter',
								fontSize: 42,
								fontWeight: 800,
								letterSpacing: '0.04em',
								lineHeight: 1.1,
								margin: 0,
								wordBreak: 'break-all',
							}}
						>
							{orderData?.orderCode}
						</p>
						{orderData?.saleId && (
							<p style={{ fontFamily: 'Inter', fontSize: 11, color: 'rgba(255,255,255,0.82)', margin: '10px 0 0' }}>
								Folio Nebula: {orderData.saleId}
							</p>
						)}
					</div>

					<div className="mt-4 p-5 rounded-[24px]" style={{ background: 'rgba(255,255,255,0.16)' }}>
						<div className="flex items-center justify-between gap-3">
							<div>
								<p style={{ fontFamily: 'Inter', fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.88)', margin: '0 0 4px' }}>
									{orderStatus === 'pending' ? 'Esperando confirmación' : orderStatus === 'completed' ? 'Pedido listo' : 'Tiempo estimado de preparación'}
								</p>
								<p style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.85)', lineHeight: 1.4, margin: 0 }}>
									{orderStatus === 'pending'
										? 'La tienda confirmará tu pedido en breve. El tiempo empieza a contar cuando lo acepten.'
										: orderStatus === 'completed'
											? 'Tu pedido está listo para recoger.'
											: (preparationMessage || 'Estamos preparando tu orden con dedicación.')}
								</p>
							</div>
							<span
								style={{
									fontFamily: 'Inter',
									fontSize: 30,
									fontWeight: 800,
									letterSpacing: '0.05em',
									color: '#FFFFFF',
									fontVariantNumeric: 'tabular-nums',
								}}
							>
								{counting ? formatTime(timeLeft) : '--:--'}
							</span>
						</div>
					</div>

					<div className="mt-4 p-5 rounded-[24px] text-center" style={{ background: 'rgba(255,255,255,0.16)' }}>
						<p style={{ fontFamily: 'Inter', fontSize: 30, fontWeight: 800, color: '#FFFFFF', lineHeight: 1, margin: '0 0 6px', fontVariantNumeric: 'tabular-nums' }}>
							${totalAmount.toFixed(2)}
						</p>
						<p style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.88)', margin: 0 }}>
							{orderData?.cartItems?.length || 0} artículos en tu pedido
						</p>
					</div>

					{orderData?.orderType === 'Domicilio' && (
						<div className="mt-4 p-5 rounded-[24px]" style={{ background: 'rgba(255,255,255,0.16)' }}>
							<h3 style={{ fontFamily: 'Inter', fontSize: 16, fontWeight: 700, color: '#FFFFFF', margin: '0 0 6px' }}>
								Último paso
							</h3>
							<p style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.88)', lineHeight: 1.45, margin: '0 0 14px' }}>
								Se abrió WhatsApp para enviar tu pedido. Si no inició, usa el botón de abajo.
							</p>
							<button
								onClick={() => window.open(`https://wa.me/529991779519?text=${encodeURIComponent(buildWhatsAppText())}`, '_blank')}
								className="w-full py-3 font-semibold text-[14px] active:scale-[0.97] transition-transform"
								style={{ background: '#FFFFFF', color: '#006675', borderRadius: 9999 }}
							>
								Enviar a WhatsApp
							</button>
						</div>
					)}

					{orderData?.ticketUrl && (
						<button
							onClick={() => window.open(orderData.ticketUrl, '_blank')}
							className="w-full py-3.5 mt-4 font-semibold text-[14px] active:scale-[0.97] transition-transform"
							style={{ background: '#FFFFFF', color: '#006675', borderRadius: 9999 }}
						>
							Ver ticket
						</button>
					)}

					<h3 style={{ fontFamily: 'Inter', fontSize: 16, fontWeight: 700, color: '#FFFFFF', margin: '24px 0 12px' }}>
						Tu pedido
					</h3>
					{orderData?.cartItems?.length ? (
						<div className="space-y-3">
							{orderData.cartItems.map((item, index) => (
								<div
									key={`${item.cartItemId || item.id}-${index}`}
									className="p-4 flex items-center justify-between gap-3"
									style={{ background: 'rgba(255,255,255,0.16)', borderRadius: 18 }}
								>
									<div className="min-w-0">
										<p style={{ fontFamily: 'Inter', fontSize: 14, fontWeight: 600, color: '#FFFFFF', margin: '0 0 2px' }}>
											{item.name}
										</p>
										{item.variants?.length > 0 && (
											<p style={{ fontFamily: 'Inter', fontSize: 11, color: 'rgba(255,255,255,0.82)', margin: '0 0 2px' }}>
												{item.variants.map(variant => variant.option).join(' · ')}
											</p>
										)}
										<p style={{ fontFamily: 'Inter', fontSize: 12, color: 'rgba(255,255,255,0.82)', margin: 0 }}>
											${Number(item.finalPrice || item.price).toFixed(2)} c/u
										</p>
									</div>
									<div className="text-right flex-shrink-0">
										<p style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 700, color: '#FFFFFF', margin: '0 0 2px' }}>
											x{item.qty}
										</p>
										<p style={{ fontFamily: 'Inter', fontSize: 14, fontWeight: 800, color: '#FFFFFF', margin: 0, fontVariantNumeric: 'tabular-nums' }}>
											${(Number(item.finalPrice || item.price) * item.qty).toFixed(2)}
										</p>
									</div>
								</div>
							))}
						</div>
					) : (
						<div className="p-5 text-center" style={{ background: 'rgba(255,255,255,0.16)', borderRadius: 18 }}>
							<p style={{ fontFamily: 'Inter', fontSize: 13, color: '#FFFFFF', margin: 0 }}>Detalles del pedido</p>
						</div>
					)}
				</div>

				<button
					onClick={handleClose}
					className="w-full h-12 mt-3 font-semibold text-[15px] active:scale-[0.97] transition-transform"
					style={{ background: '#FFFFFF', color: '#006675', borderRadius: 9999 }}
				>
					Entendido
				</button>
			</div>
		</div>
	);
};

export default ModalSuccessMobile;
