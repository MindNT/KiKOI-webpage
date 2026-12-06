import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useCartStore } from '../../cartStore';
import { toast } from 'sonner';
import CartHeader from './CartHeader';
import ProductCardCart from './ProductCardCart';
import ModalDirection from './ModalDirection';
import PaymentScreen from './PaymentScreen';
import { rewardBlockMessage, markRewardRedeemed } from '../../utils/membershipRewards';

const cartToast = (title, subtitle) => {
	toast(
		<div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
			<span style={{ fontWeight: 700, fontSize: '14px', lineHeight: '18px' }}>{title}</span>
			<span style={{ fontWeight: 400, fontSize: '13px', lineHeight: '17px', opacity: 0.9 }}>{subtitle}</span>
		</div>,
		{
			position: 'top-left',
			duration: 2000,
			icon: false,
			style: {
				background: '#006675',
				color: '#FFFFFF',
				fontFamily: 'Inter, sans-serif',
				borderRadius: '12px',
				border: 'none',
				boxShadow: '0 4px 16px rgba(0, 102, 117, 0.35)',
				alignItems: 'flex-start',
			},
		}
	);
};

const OrderTypeButton = ({ active, onClick, label, children }) => (
	<button
		onClick={onClick}
		className="flex-1 min-w-0 flex flex-row items-center justify-center gap-2 py-3 px-1.5 active:scale-95 transition-transform"
		style={{
			background: active ? '#006675' : '#F5F5F7',
			borderRadius: 16,
			border: 'none',
		}}
	>
		<span
			className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
			style={{ background: active ? 'rgba(255,255,255,0.22)' : '#FFFFFF' }}
		>
			{children(active ? '#FFFFFF' : '#006675')}
		</span>
		<span
			style={{
				fontFamily: 'Inter',
				fontSize: 11,
				fontWeight: active ? 700 : 500,
				color: active ? '#FFFFFF' : '#006675',
				whiteSpace: 'nowrap',
			}}
		>
			{label}
		</span>
	</button>
);

const Billingcar = () => {
	const [, setLocation] = useLocation();
	const cartOpen = useCartStore(state => state.cartOpen);
	const setCartOpen = useCartStore(state => state.setCartOpen);
	const cart = useCartStore(state => state.cart);
	const removeFromCart = useCartStore(state => state.removeFromCart);
	const cartTotal = useCartStore(state => state.cartTotal);
	const clearCart = useCartStore(state => state.clearCart);
	const customer = useCartStore(state => state.customer);
	const isGuest = useCartStore(state => state.isGuest);
	const customerId = useCartStore(state => state.customerId);
	const goToLogin = useCartStore(state => state.goToLogin);
	// Sin cuenta no se levanta ningún pedido: la tienda necesita nombre y teléfono para entregarlo.
	const needsAccount = !customerId || isGuest;
	const setActiveOrder = useCartStore(state => state.setActiveOrder);
	const fetchSalesHistory = useCartStore(state => state.fetchSalesHistory);
	const clearPendingOffer = useCartStore(state => state.clearPendingOffer);
	const refreshCustomer = useCartStore(state => state.refreshCustomer);
	const [orderType, setOrderType] = useState('Sucursal');
	const [deliveryLocation, setDeliveryLocation] = useState(null);
	const [addressString, setAddressString] = useState('');
	const [isDirectionModalOpen, setIsDirectionModalOpen] = useState(false);
	const [paymentOpen, setPaymentOpen] = useState(false);

	const envioCost = Number(deliveryLocation?.delivery_cost) || 0;
	const total = cartTotal + envioCost;
	const blockMessage = rewardBlockMessage(cart, orderType);

	const handleBack = () => {
		setCartOpen(false);
		setPaymentOpen(false);
		setLocation('/menu');
	};

	const handleClearCart = () => {
		clearCart();
		cartToast('Carrito vaciado', 'Se eliminaron todos los productos');
	};

	const handleContinue = () => {
		if (orderType === 'Domicilio' && !deliveryLocation) {
			setIsDirectionModalOpen(true);
			return;
		}
		setPaymentOpen(true);
	};

	const handleCheckoutSuccess = (saleResult) => {
		cart.filter(item => item.isReward).forEach(item => markRewardRedeemed(item.rewardKey, saleResult?.saleId));
		setActiveOrder(saleResult);
		clearCart();
		clearPendingOffer();
		setPaymentOpen(false);
		setCartOpen(false);
		// Refresca visitas del mes y totales para que la membresía quede al día.
		fetchSalesHistory({ limit: 100, offset: 0 });
		// Saldo de puntos al día (el pago con puntos lo descuenta en el backend).
		refreshCustomer();
	};

	if (!cartOpen) return null;

	return (
		<>
			<div
				className="fixed inset-0 z-[100] bg-white"
				style={{ animation: 'cartSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
			>
				<style>{`
					@keyframes cartSlideUp {
						from { transform: translateY(100%); }
						to { transform: translateY(0); }
					}
				`}</style>

				<div className="w-full sm:max-w-[640px] md:max-w-full mx-auto h-full flex flex-col">
					<div className="flex-shrink-0">
						<CartHeader
							onBack={handleBack}
							onClear={cart.length > 0 ? handleClearCart : undefined}
							customerName={customer?.name}
							customerUsername={customer?.username || customer?.tel}
							isGuest={isGuest}
						/>
					</div>

					<div className="px-6 mt-5 mb-3 flex-shrink-0">
						<h3 style={{ fontFamily: 'Inter', fontSize: 24, fontWeight: 700, color: '#1D1D1F', margin: 0 }}>
							Tu orden
						</h3>
					</div>

					<div className="flex-1 overflow-y-auto px-6 pb-4">
						{cart.length === 0 ? (
							<div className="h-full flex flex-col items-center justify-center gap-4" style={{ color: '#6E6E73' }}>
								<div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: '#F5F5F7' }}>
									<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#006675" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
										<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 8H6" />
										<path d="M9 20h.01M18 20h.01" />
									</svg>
								</div>
								<p style={{ fontFamily: 'Inter', fontSize: 15, color: '#6E6E73', margin: 0 }}>Tu carrito está vacío</p>
							</div>
						) : (
							cart.map(item => (
								<ProductCardCart
									key={item.cartItemId}
									item={{ ...item, price: item.finalPrice || item.price }}
									onDelete={(cartItemId) => {
										const deleted = cart.find(product => product.cartItemId === cartItemId);
										removeFromCart(cartItemId);
										if (deleted) cartToast('Eliminado', `${deleted.name} salió del carrito`);
									}}
								/>
							))
						)}
					</div>

					{cart.length > 0 && (
						<div className="flex-shrink-0 px-6 pt-4 pb-8" style={{ background: '#FFFFFF', boxShadow: '0 -8px 28px rgba(0,0,0,0.06)' }}>
							<h4 style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#1D1D1F', margin: '0 0 10px' }}>
								Tipo de orden
							</h4>
							<div className="flex gap-2 mb-5">
								<OrderTypeButton
									active={orderType === 'Sucursal'}
									onClick={() => { setOrderType('Sucursal'); setDeliveryLocation(null); setAddressString(''); }}
									label="Sucursal"
								>
									{(color) => (
										<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
											<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v5" />
										</svg>
									)}
								</OrderTypeButton>
								<OrderTypeButton
									active={orderType === 'PickUp'}
									onClick={() => { setOrderType('PickUp'); setDeliveryLocation(null); setAddressString(''); }}
									label="PickUp"
								>
									{(color) => (
										<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
											<path d="M16 11V7a4 4 0 0 0-8 0v4M5 9h14l1 12H4L5 9z" />
										</svg>
									)}
								</OrderTypeButton>
								<OrderTypeButton
									active={orderType === 'Domicilio'}
									onClick={() => setIsDirectionModalOpen(true)}
									label="Domicilio"
								>
									{(color) => (
										<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
											<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
											<path d="M9 22V12h6v10" />
										</svg>
									)}
								</OrderTypeButton>
							</div>

							<div className="flex justify-between items-center mb-4">
								<div>
									<span style={{ fontFamily: 'Inter', fontSize: 13, color: '#6E6E73' }}>
										{orderType === 'Domicilio' && deliveryLocation ? `Envío · ${deliveryLocation.name}` : 'Total antes de descuentos'}
									</span>
									{orderType === 'Domicilio' && deliveryLocation && (
										<span style={{ display: 'block', fontFamily: 'Inter', fontSize: 12, color: '#6E6E73' }}>
											Productos ${cartTotal.toFixed(2)} + envío ${envioCost.toFixed(2)}
										</span>
									)}
								</div>
								<span style={{ fontFamily: 'Inter', fontSize: 22, fontWeight: 800, color: '#006675', fontVariantNumeric: 'tabular-nums' }}>
									${total.toFixed(2)}
								</span>
							</div>

							{blockMessage && (
								<p style={{ fontFamily: 'Inter', fontSize: 12, fontWeight: 600, color: '#006675', margin: '0 0 10px', lineHeight: 1.4 }}>
									{blockMessage}
								</p>
							)}

							{needsAccount ? (
								<div>
									<p style={{ fontFamily: 'Inter', fontSize: 13, color: '#1D1D1F', lineHeight: 1.45, margin: '0 0 12px' }}>
										Para levantar tu pedido necesitas una cuenta. Así la tienda sabe quién eres y a quién entregarle tu orden.
									</p>
									<div className="flex gap-2">
										<button
											onClick={() => goToLogin('login')}
											className="flex-1 py-3 font-semibold text-[14px] active:scale-[0.97] transition-transform"
											style={{ background: '#F5F5F7', color: '#006675', borderRadius: 9999 }}
										>
											Ya tengo cuenta
										</button>
										<button
											onClick={() => goToLogin('register')}
											className="flex-1 py-3 text-white font-semibold text-[14px] active:scale-[0.97] transition-transform"
											style={{ background: '#006675', borderRadius: 9999 }}
										>
											Registrarme
										</button>
									</div>
								</div>
							) : (
								<button
									onClick={handleContinue}
									disabled={!orderType || Boolean(blockMessage)}
									className="w-full py-3 text-white font-semibold text-[15px] active:scale-[0.97] transition-transform disabled:opacity-50"
									style={{ background: '#006675', borderRadius: 9999 }}
								>
									Continuar al pago
								</button>
							)}
						</div>
					)}
				</div>

				<ModalDirection
					isOpen={isDirectionModalOpen}
					onClose={() => setIsDirectionModalOpen(false)}
					onConfirm={(addressStr, location) => {
						setAddressString(addressStr);
						setDeliveryLocation(location);
						setOrderType('Domicilio');
						setIsDirectionModalOpen(false);
					}}
				/>
			</div>

			{paymentOpen && (
				<PaymentScreen
					cart={cart}
					orderType={orderType}
					deliveryLocation={deliveryLocation}
					addressString={addressString}
					envioCost={envioCost}
					onBack={() => setPaymentOpen(false)}
					onSuccess={handleCheckoutSuccess}
				/>
			)}
		</>
	);
};

export default Billingcar;
