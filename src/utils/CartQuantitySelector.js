import React from 'react';

/**
 * CartQuantitySelector - Controles transparentes sobre la tarjeta azul del carrito.
 */
const CartQuantitySelector = ({ quantity, onIncrease, onDecrease, className = '' }) => {
	return (
		<div className={`flex items-center gap-1.5 ${className}`}>
			<button
				onClick={onDecrease}
				disabled={quantity <= 1}
				className="w-8 h-8 flex items-center justify-center rounded-full active:scale-90 transition-transform disabled:opacity-40"
				style={{ background: 'rgba(255,255,255,0.18)', border: 'none' }}
				aria-label="Restar"
			>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round">
					<path d="M5 12h14" />
				</svg>
			</button>

			<span
				className="flex items-center justify-center"
				style={{
					minWidth: 44,
					height: 32,
					padding: '0 10px',
					borderRadius: 9999,
					background: 'rgba(255,255,255,0.14)',
					fontFamily: 'Inter',
					fontWeight: 700,
					fontSize: 14,
					color: '#FFFFFF',
					fontVariantNumeric: 'tabular-nums',
				}}
			>
				{quantity}
			</span>

			<button
				onClick={onIncrease}
				className="w-8 h-8 flex items-center justify-center rounded-full active:scale-90 transition-transform"
				style={{ background: 'rgba(255,255,255,0.18)', border: 'none' }}
				aria-label="Sumar"
			>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round">
					<path d="M12 5v14M5 12h14" />
				</svg>
			</button>
		</div>
	);
};

export default CartQuantitySelector;
