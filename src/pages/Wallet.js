import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import WhiteRoundedReturn from '../utils/WhiteRoundedReturn';
import Footer from '../components/pc/Footer';
import { useCartStore } from '../cartStore';
import { fetchCustomerPoints } from '../utils/nebulaApi';

const PAGE_SIZE = 20;

const MOVEMENT_LABELS = {
	earned: 'Compra',
	redeemed: 'Canje con puntos',
	adjusted: 'Ajuste de puntos',
	expired: 'Puntos caducados',
};

const formatMoney = (value) => `$${(Number(value) || 0).toFixed(2)}`;

const formatDate = (value) => new Date(value).toLocaleString('es-MX', {
	day: '2-digit',
	month: 'short',
	hour: '2-digit',
	minute: '2-digit',
	timeZone: 'America/Merida',
});

// Los canjes y caducidades restan aunque el backend envíe el monto en positivo.
const signedPoints = (movement) => {
	const amount = Math.abs(Number(movement.points) || 0);
	if (movement.movement_type === 'earned') return amount;
	if (movement.movement_type === 'redeemed' || movement.movement_type === 'expired') return -amount;
	return Number(movement.points) || 0;
};

const MovementIcon = ({ type }) => {
	const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: '#006675', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
	if (type === 'redeemed') {
		return <svg {...common}><path d="M20 12v8H4v-8" /><path d="M2 7h20v5H2z" /><path d="M12 22V7" /></svg>;
	}
	if (type === 'expired') {
		return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
	}
	if (type === 'adjusted') {
		return <svg {...common}><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="9" cy="6" r="2" fill="#FFFFFF" /><circle cx="15" cy="12" r="2" fill="#FFFFFF" /><circle cx="8" cy="18" r="2" fill="#FFFFFF" /></svg>;
	}
	return <svg {...common}><path d="M12 3c1 5 2 7 7 9-5 2-6 4-7 9-1-5-2-7-7-9 5-2 6-4 7-9Z" /></svg>;
};

const sectionLabelStyle = {
	fontFamily: 'Inter',
	fontSize: 11,
	fontWeight: 700,
	letterSpacing: '0.06em',
	textTransform: 'uppercase',
	color: '#6E6E73',
	margin: '0 0 8px',
};

const Wallet = () => {
	const [, setLocation] = useLocation();
	const customer = useCartStore(state => state.customer);
	const customerId = useCartStore(state => state.customerId);
	const isGuest = useCartStore(state => state.isGuest);
	const pointsConfig = useCartStore(state => state.pointsConfig);
	const refreshCustomer = useCartStore(state => state.refreshCustomer);
	const goToLogin = useCartStore(state => state.goToLogin);
	const [history, setHistory] = useState({ status: 'idle', movements: [], total: 0 });
	const [loadingMore, setLoadingMore] = useState(false);

	const balance = Number(customer?.points_balance) || 0;
	const lifetime = Number(customer?.points_lifetime_earned) || 0;
	const pointValue = pointsConfig?.pointValueInPesos || 0;
	const hasMore = history.movements.length < history.total;

	useEffect(() => {
		if (isGuest || !customerId) return undefined;
		let cancelled = false;
		refreshCustomer();
		setHistory({ status: 'loading', movements: [], total: 0 });

		fetchCustomerPoints(customerId, { limit: PAGE_SIZE, offset: 0 })
			.then(data => {
				if (!cancelled) setHistory({ status: 'ready', movements: data.movements, total: data.totalMovements });
			})
			.catch(() => {
				if (!cancelled) setHistory({ status: 'error', movements: [], total: 0 });
			});

		return () => { cancelled = true; };
	}, [customerId, isGuest, refreshCustomer]);

	const loadMore = () => {
		setLoadingMore(true);
		fetchCustomerPoints(customerId, { limit: PAGE_SIZE, offset: history.movements.length })
			.then(data => {
				setHistory(prev => ({
					...prev,
					movements: [...prev.movements, ...data.movements],
					total: data.totalMovements,
				}));
			})
			.catch(() => {})
			.finally(() => setLoadingMore(false));
	};

	const renderMovements = () => {
		if (history.status === 'loading' || history.status === 'idle') {
			return <p style={{ fontFamily: 'Inter', fontSize: 13, color: '#6E6E73', margin: 0 }}>Cargando movimientos...</p>;
		}
		if (history.status === 'error') {
			return <p style={{ fontFamily: 'Inter', fontSize: 13, color: '#6E6E73', margin: 0 }}>No pudimos cargar tus movimientos. Intenta de nuevo más tarde.</p>;
		}
		if (!history.movements.length) {
			return <p style={{ fontFamily: 'Inter', fontSize: 13, color: '#6E6E73', margin: 0, lineHeight: 1.4 }}>Aún no tienes movimientos. Tu próxima compra en sucursal o PickUp empieza a sumar puntos.</p>;
		}

		return (
			<>
				<div className="flex flex-col">
					{history.movements.map((movement, index) => {
						const points = signedPoints(movement);
						return (
							<div
								key={movement.id ?? index}
								className="flex items-center gap-3 py-3"
								style={{ borderTop: index === 0 ? 'none' : '1px solid #F5F5F7' }}
							>
								<span className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#F5F5F7' }}>
									<MovementIcon type={movement.movement_type} />
								</span>
								<div className="min-w-0 flex-1">
									<p style={{ fontFamily: 'Inter', fontSize: 14, fontWeight: 600, color: '#1D1D1F', margin: 0 }}>
										{MOVEMENT_LABELS[movement.movement_type] || 'Movimiento'}
									</p>
									<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
										{movement.created_at ? formatDate(movement.created_at) : ''}
										{movement.notes ? ` · ${movement.notes}` : ''}
									</p>
								</div>
								<span style={{
									fontFamily: 'Inter',
									fontSize: 15,
									fontWeight: 700,
									color: points >= 0 ? '#006675' : '#6E6E73',
									fontVariantNumeric: 'tabular-nums',
									flexShrink: 0,
								}}>
									{points > 0 ? `+${points}` : points}
								</span>
							</div>
						);
					})}
				</div>
				{hasMore && (
					<button
						onClick={loadMore}
						disabled={loadingMore}
						className="w-full h-11 mt-3 font-semibold text-[13px] active:scale-[0.97] transition-transform disabled:opacity-50"
						style={{ background: '#F5F5F7', color: '#006675', borderRadius: 9999 }}
					>
						{loadingMore ? 'Cargando...' : 'Ver más movimientos'}
					</button>
				)}
			</>
		);
	};

	return (
		<div className="min-h-screen flex justify-center" style={{ background: '#006675' }}>
			<div className="w-full max-w-[480px] flex flex-col min-h-screen pb-32">
				<style>{`
					@keyframes walletFadeIn {
						from { opacity: 0; transform: translateY(15px); }
						to { opacity: 1; transform: translateY(0); }
					}
					.wallet-in { animation: walletFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
				`}</style>

				<div className="px-6 pt-6 pb-4">
					<WhiteRoundedReturn onClick={() => setLocation('/menu')} />
				</div>

				<header className="px-6 pb-6">
					<p style={{ fontFamily: 'Inter', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#E6F0F1', margin: '0 0 4px' }}>
						KiKOI Wallet
					</p>
					<h1 style={{ fontFamily: 'Inter', fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', color: '#FFFFFF', margin: 0 }}>
						Tus KiKOI Points
					</h1>
				</header>

				<main className="px-6 flex flex-col gap-5 wallet-in">
					{isGuest ? (
						<div className="p-6 rounded-3xl" style={{ background: '#FFFFFF', boxShadow: '0 10px 30px rgba(0,0,0,0.10)' }}>
							<h2 style={{ fontFamily: 'Inter', fontSize: 20, fontWeight: 700, color: '#1D1D1F', margin: '0 0 6px' }}>
								Crea tu cuenta
							</h2>
							<p style={{ fontFamily: 'Inter', fontSize: 13, lineHeight: 1.45, color: '#6E6E73', margin: 0 }}>
								Con tu cuenta acumulas KiKOI Points en cada compra y puedes pagar tus pedidos con ellos.
							</p>
							<button
								onClick={() => goToLogin('register')}
								className="w-full h-12 mt-5 text-white font-semibold text-[14px] active:scale-[0.97] transition-transform"
								style={{ background: '#006675', borderRadius: 9999 }}
							>
								Registrarme
							</button>
						</div>
					) : (
						<>
							<section className="p-6 rounded-3xl" style={{ background: '#FFFFFF', boxShadow: '0 10px 30px rgba(0,0,0,0.10)' }}>
								<p style={sectionLabelStyle}>Saldo disponible</p>
								<p style={{ fontFamily: 'Inter', fontSize: 44, fontWeight: 800, color: '#006675', lineHeight: 1, margin: 0, fontVariantNumeric: 'tabular-nums' }}>
									{balance}
									<span style={{ fontSize: 18, fontWeight: 700, marginLeft: 6 }}>pts</span>
								</p>
								<p style={{ fontFamily: 'Inter', fontSize: 13, color: '#1D1D1F', margin: '8px 0 0' }}>
									{pointValue > 0 ? `Equivale a ${formatMoney(balance * pointValue)} en tu próxima compra` : 'Valor de tus puntos no disponible por ahora'}
								</p>

								<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: '12px 0 0' }}>
									Ganados en total: {lifetime} pts
								</p>

								<button
									onClick={() => setLocation('/menu')}
									className="w-full h-12 mt-5 text-white font-semibold text-[14px] active:scale-[0.97] transition-transform"
									style={{ background: '#006675', borderRadius: 9999, boxShadow: '0 8px 30px rgba(0, 102, 117, 0.25)' }}
								>
									Ordenar con puntos
								</button>

								<details className="mt-4" style={{ fontFamily: 'Inter' }}>
									<summary style={{ fontSize: 13, fontWeight: 600, color: '#006675', cursor: 'pointer' }}>
										¿Cómo se gana y se usa?
									</summary>
									{!pointsConfig && (
										<p style={{ fontSize: 13, color: '#6E6E73', margin: '10px 0 0' }}>Cargando reglas...</p>
									)}
									{pointsConfig && !pointsConfig.isActive && (
										<p style={{ fontSize: 13, color: '#6E6E73', margin: '10px 0 0', lineHeight: 1.45 }}>
											El programa de puntos está pausado por ahora.
										</p>
									)}
									{pointsConfig?.isActive && (
										<ul className="flex flex-col gap-2 m-0 mt-3 p-0" style={{ listStyle: 'none' }}>
											<li style={{ fontSize: 13, color: '#1D1D1F', lineHeight: 1.45 }}>
												Ganas 1 punto por cada {formatMoney(pointsConfig.pesosPerPoint)} que pagues en efectivo, débito o crédito.
											</li>
											<li style={{ fontSize: 13, color: '#1D1D1F', lineHeight: 1.45 }}>
												Cada punto vale {formatMoney(pointsConfig.pointValueInPesos)} en sucursal o PickUp.
												{pointsConfig.minPointsToRedeem > 0 && ` Necesitas al menos ${pointsConfig.minPointsToRedeem} pts para pagar con puntos.`}
											</li>
											<li style={{ fontSize: 12, color: '#6E6E73', lineHeight: 1.45 }}>
												Las compras con puntos no generan puntos nuevos ni se usan para envíos a domicilio.
											</li>
										</ul>
									)}
								</details>
							</section>

							<section className="p-6 rounded-3xl" style={{ background: '#FFFFFF', boxShadow: '0 10px 30px rgba(0,0,0,0.10)' }}>
								<p style={{ ...sectionLabelStyle, margin: '0 0 12px' }}>Movimientos</p>
								{renderMovements()}
							</section>
						</>
					)}
				</main>
			</div>

			<Footer active="membership" setActive={() => {}} />
		</div>
	);
};

export default Wallet;
