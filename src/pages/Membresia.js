import React, { useReducer, useState } from 'react';
import { useLocation } from 'wouter';
import Footer from '../components/pc/Footer';
import { useCartStore } from '../cartStore';
import { MEMBERSHIP_LEVELS, resolveLevel, rewardFromLevel, rewardValidDays } from '../config/membership';
import {
	loadRewardRecord,
	revealRewardCard,
	rewardKeyFor,
	REWARD_WINDOW_MS,
} from '../utils/membershipRewards';

const levels = MEMBERSHIP_LEVELS;

const formatDeadline = (value) => new Date(value).toLocaleString('es-MX', {
	day: '2-digit',
	month: 'short',
	hour: '2-digit',
	minute: '2-digit',
	timeZone: 'America/Merida',
});

const Icon = ({ name, size = 18, color = 'currentColor' }) => {
	const common = {
		width: size,
		height: size,
		viewBox: '0 0 24 24',
		fill: 'none',
		stroke: color,
		strokeWidth: 2.2,
		strokeLinecap: 'round',
		strokeLinejoin: 'round',
	};
	if (name === 'check') return <svg {...common}><polyline points="20 6 9 17 4 12" /></svg>;
	if (name === 'lock') {
		return (
			<svg {...common}>
				<rect x="5" y="10" width="14" height="10" rx="2" />
				<path d="M8 10V7a4 4 0 0 1 8 0v3" />
			</svg>
		);
	}
	return null;
};

const RowButton = ({ children, onClick, disabled = false, outline = false }) => (
	<button
		onClick={onClick}
		disabled={disabled}
		className="h-9 px-4 flex-shrink-0 text-[13px] font-semibold active:scale-95 transition-transform disabled:opacity-60"
		style={{
			background: outline ? '#FFFFFF' : '#006675',
			color: outline ? '#006675' : '#FFFFFF',
			border: outline ? '1.5px solid #006675' : 'none',
			borderRadius: 9999,
		}}
	>
		{children}
	</button>
);

// Una fila del camino. El botón de la derecha cambia según el estado de la tarjeta del nivel.
const LevelRow = ({ step, card, current, busy, error, onReveal, onAdd, onOpenCart }) => {
	const { status, deadline, record } = card;
	const item = record?.item;
	const reached = status !== 'locked';
	const highlighted = reached || current;

	const subtitle = {
		locked: 'Por desbloquear',
		noCard: 'Alcanzado',
		ready: `Tarjeta sorpresa · vence ${formatDeadline(deadline)}`,
		revealed: `${item?.name} · GRATIS · vence ${formatDeadline(deadline)}`,
		inCart: `${item?.name} · en tu pedido`,
		redeemed: `${item?.name} · canjeado`,
		expired: 'Venció sin canjear',
	}[status];

	let action = null;
	if (status === 'ready') {
		action = <RowButton onClick={onReveal} disabled={busy}>{busy ? '...' : 'Reclamar'}</RowButton>;
	} else if (status === 'revealed') {
		action = <RowButton onClick={onAdd}>Agregar</RowButton>;
	} else if (status === 'inCart') {
		action = <RowButton outline onClick={onOpenCart}>Ver pedido</RowButton>;
	} else if (status === 'redeemed' || status === 'noCard') {
		action = (
			<span className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#F5F5F7', color: '#006675' }}>
				<Icon name="check" size={16} />
			</span>
		);
	} else if (status === 'locked') {
		action = (
			<span className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#F5F5F7', color: '#6E6E73' }}>
				<Icon name="lock" size={16} />
			</span>
		);
	}

	return (
		<div className="relative z-10 flex items-center gap-3">
			<span
				className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
				style={{
					background: highlighted ? '#006675' : '#FFFFFF',
					color: highlighted ? '#FFFFFF' : '#6E6E73',
					boxShadow: '0 4px 14px rgba(0,0,0,0.10)',
					fontFamily: 'Inter',
					fontSize: 15,
					fontWeight: 800,
				}}
			>
				{step.level}
			</span>

			<div
				className="flex-1 min-w-0 p-4 rounded-2xl flex items-center gap-3"
				style={{
					background: '#FFFFFF',
					boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
					border: current ? '2px solid #006675' : '2px solid transparent',
				}}
			>
				{(status === 'revealed' || status === 'inCart') && item?.img && (
					<span className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#F5F5F7' }}>
						<img src={item.img} alt={item.name} className="object-contain" style={{ width: '80%', height: '80%' }} />
					</span>
				)}
				<div className="min-w-0 flex-1">
					<p style={{ fontFamily: 'Inter', fontSize: 14, fontWeight: 700, color: '#1D1D1F', margin: '0 0 2px' }}>
						{step.name}
					</p>
					<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: 0, lineHeight: 1.35 }}>
						{subtitle}
					</p>
					{error && (
						<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#1D1D1F', margin: '6px 0 0', lineHeight: 1.35 }}>{error}</p>
					)}
				</div>
				{action}
			</div>
		</div>
	);
};

const Membresia = () => {
	const [, setLocation] = useLocation();
	const customer = useCartStore(state => state.customer);
	const customerId = useCartStore(state => state.customerId);
	const isGuest = useCartStore(state => state.isGuest);
	const cart = useCartStore(state => state.cart);
	const goToLogin = useCartStore(state => state.goToLogin);
	const salesHistory = useCartStore(state => state.salesHistory);
	const pointsConfig = useCartStore(state => state.pointsConfig);
	const addRewardToCart = useCartStore(state => state.addRewardToCart);
	const setCartOpen = useCartStore(state => state.setCartOpen);
	// Estado de la tarjeta que se está reclamando: { [key]: { busy, error } }.
	const [revealState, setRevealState] = useState({});
	// Fuerza una relectura del registro de tarjetas (localStorage) tras reclamar una.
	const [, refreshCards] = useReducer(count => count + 1, 0);

	// Las visitas se usan solo internamente para calcular el nivel y las ventanas; no se muestran.
	const ordersThisMonth = salesHistory?.monthly_visits ?? 0;
	const currentLevel = resolveLevel(ordersThisMonth);
	const pointsBalance = Number(customer?.points_balance) || 0;
	const pointValue = pointsConfig?.pointValueInPesos || 0;

	// Fechas de las visitas de este mes, de la más antigua a la más reciente.
	// monthly_visits cuenta las visitas más recientes del historial.
	const monthVisitTimes = (salesHistory?.history || [])
		.map(sale => new Date(sale.sale_date).getTime())
		.filter(Number.isFinite)
		.sort((a, b) => b - a)
		.slice(0, ordersThisMonth)
		.reverse();

	// Momento en que el cliente alcanzó el nivel: la visita número visitsGoal del mes.
	const levelReachedAt = (step) => {
		if (step.visitsGoal <= 0 || monthVisitTimes.length < step.visitsGoal) return null;
		return monthVisitTimes[step.visitsGoal - 1];
	};

	// Estado del nivel: locked, noCard (alcanzado sin tarjeta), ready, revealed, inCart, redeemed o expired.
	const now = Date.now();
	const cardFor = (step) => {
		if (step.visitsGoal > ordersThisMonth) return { step, status: 'locked' };
		if (step.level < rewardFromLevel) return { step, status: 'noCard' };
		const reachedAt = levelReachedAt(step);
		// Sin fecha de llegada (historial truncado) el nivel ya quedó atrás.
		if (reachedAt === null) return { step, status: 'expired' };

		const key = rewardKeyFor(customerId, reachedAt, step.level);
		const record = loadRewardRecord(key);
		const deadline = reachedAt + REWARD_WINDOW_MS;
		const base = { step, key, record, deadline };

		if (record?.status === 'redeemed') return { ...base, status: 'redeemed' };
		if (cart.some(line => line.rewardKey === key)) return { ...base, status: 'inCart' };
		if (now > deadline) return { ...base, status: 'expired' };
		if (record?.item) return { ...base, status: 'revealed' };
		return { ...base, status: 'ready' };
	};

	const handleReveal = async (card) => {
		setRevealState(prev => ({ ...prev, [card.key]: { busy: true, error: '' } }));
		try {
			await revealRewardCard(card.key);
			setRevealState(prev => ({ ...prev, [card.key]: { busy: false, error: '' } }));
		} catch (error) {
			setRevealState(prev => ({ ...prev, [card.key]: { busy: false, error: error.message || 'No pudimos mostrar tu regalo.' } }));
		}
		refreshCards();
	};

	const handleAddReward = (card) => {
		addRewardToCart({ rewardKey: card.key, item: card.record.item, rewardExpiresAt: card.deadline });
		setCartOpen(true);
		setLocation('/menu');
	};

	const handleOpenCart = () => {
		setCartOpen(true);
		setLocation('/menu');
	};

	const handleRegister = () => goToLogin('register');

	const sectionTitle = {
		fontFamily: 'Inter',
		fontSize: 16,
		fontWeight: 700,
		color: '#FFFFFF',
		margin: '0 0 12px',
	};

	return (
		<div className="min-h-screen flex justify-center" style={{ background: '#006675' }}>
			<div className="w-full max-w-[480px] flex flex-col min-h-screen">
				<header className="flex-shrink-0 px-6 pt-6 pb-4">
					<p style={{ fontFamily: 'Inter', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#E6F0F1', margin: '0 0 4px' }}>
						KiKOI Premios
					</p>
					<h1 style={{ fontFamily: 'Inter', fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', color: '#FFFFFF', margin: 0 }}>
						Mi membresía
					</h1>
				</header>

				<main className="flex-1 overflow-y-auto px-6 pb-32">
					{isGuest ? (
						<>
							<div className="p-6 rounded-3xl" style={{ background: '#FFFFFF', boxShadow: '0 10px 30px rgba(0,0,0,0.10)' }}>
								<h2 style={{ fontFamily: 'Inter', fontSize: 21, fontWeight: 700, color: '#1D1D1F', margin: '0 0 6px' }}>
									Regístrate y gana premios
								</h2>
								<p style={{ fontFamily: 'Inter', fontSize: 13, lineHeight: 1.45, color: '#6E6E73', margin: 0 }}>
									Con tu cuenta acumulas KiKOI Points y desbloqueas premios en cada nivel.
								</p>
								<button
									onClick={handleRegister}
									className="w-full h-12 mt-5 text-white font-semibold text-[14px] active:scale-[0.97] transition-transform"
									style={{ background: '#006675', borderRadius: 9999 }}
								>
									Registrarme
								</button>
							</div>

							<h3 style={{ ...sectionTitle, margin: '24px 0 12px' }}>Tu camino</h3>
							<div className="relative flex flex-col gap-3">
								<div className="absolute left-6 top-4 bottom-4" style={{ width: 2, background: '#E6F0F1' }} />
								{levels.map(step => (
									<LevelRow key={step.level} step={step} card={{ status: 'locked' }} current={false} />
								))}
							</div>
						</>
					) : (
						<>
							<section className="p-6 rounded-3xl mb-4" style={{ background: '#FFFFFF', boxShadow: '0 10px 30px rgba(0,0,0,0.10)' }}>
								<p style={{ fontFamily: 'Inter', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#6E6E73', margin: '0 0 6px' }}>
									KiKOI Points
								</p>
								<p style={{ fontFamily: 'Inter', fontSize: 52, fontWeight: 800, color: '#006675', lineHeight: 1, margin: 0, fontVariantNumeric: 'tabular-nums' }}>
									{pointsBalance}
								</p>
								{pointValue > 0 && (
									<p style={{ fontFamily: 'Inter', fontSize: 13, color: '#6E6E73', margin: '8px 0 0' }}>
										Equivale a ${(pointsBalance * pointValue).toFixed(2)}
									</p>
								)}
								<button
									onClick={() => setLocation('/wallet')}
									style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 600, color: '#006675', background: 'transparent', border: 'none', padding: 0, marginTop: 12 }}
								>
									Ver movimientos →
								</button>
							</section>

							<section className="p-5 rounded-3xl mb-8" style={{ background: 'rgba(255,255,255,0.16)' }}>
								<p style={{ fontFamily: 'Inter', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#E6F0F1', margin: '0 0 4px' }}>
									Tu nivel
								</p>
								<p style={{ fontFamily: 'Inter', fontSize: 22, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
									{salesHistory ? `Nivel ${currentLevel} · ${levels[currentLevel - 1].name}` : 'Calculando tu nivel'}
								</p>
							</section>

							<h3 style={sectionTitle}>Tu camino</h3>
							<div className="relative flex flex-col gap-3">
								<div className="absolute left-6 top-4 bottom-4" style={{ width: 2, background: '#E6F0F1' }} />
								{levels.map(step => {
									const card = cardFor(step);
									return (
										<LevelRow
											key={step.level}
											step={step}
											card={card}
											current={step.level === currentLevel}
											busy={revealState[card.key]?.busy}
											error={revealState[card.key]?.error}
											onReveal={() => handleReveal(card)}
											onAdd={() => handleAddReward(card)}
											onOpenCart={handleOpenCart}
										/>
									);
								})}
							</div>
							<p style={{ fontFamily: 'Inter', fontSize: 11, color: '#E6F0F1', textAlign: 'center', margin: '20px 0 0', lineHeight: 1.4 }}>
								Cada premio dura {rewardValidDays} días desde que alcanzas el nivel.
							</p>
						</>
					)}
				</main>

				<Footer active="membership" setActive={() => {}} />
			</div>
		</div>
	);
};

export default Membresia;
