import React from 'react';

/**
 * CartHeader - Encabezado del carrito. El teléfono se solicita hasta el cierre de compra.
 */
const CartHeader = ({ onBack, onClear, customerName, customerUsername, isGuest }) => {
	return (
		<div className="px-6 py-6" style={{ background: '#FFFFFF' }}>
			<div className="flex items-center justify-between">
				<button
					onClick={onBack}
					className="flex items-center gap-2 px-4 py-2 text-white font-semibold text-[13px] active:scale-95 transition-transform"
					style={{ background: '#006675', borderRadius: 9999 }}
				>
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
						<path d="M15 18l-6-6 6-6" />
					</svg>
					Regresar
				</button>
				<h2 className="flex-1 text-center" style={{ fontFamily: 'Inter', fontSize: 20, fontWeight: 700, color: '#1D1D1F', letterSpacing: '-0.01em', margin: 0 }}>
					Tu carrito
				</h2>
				{onClear && (
					<button
						onClick={onClear}
						className="px-3 py-2 font-semibold text-[12px] active:scale-95 transition-transform"
						style={{ background: '#F5F5F7', color: '#006675', borderRadius: 9999 }}
					>
						Vaciar
					</button>
				)}
			</div>

			<div className="mt-5 px-4 py-3 flex items-center gap-2" style={{ background: '#F5F5F7', borderRadius: 16 }}>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#006675" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
					<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
					<circle cx="12" cy="7" r="4" />
				</svg>
				<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: 0 }}>
					{isGuest
						? 'Estás ordenando como invitado.'
						: customerName
							? `Sesión iniciada como ${customerName}${customerUsername ? ` (${customerUsername})` : ''}.`
							: 'Sesión iniciada.'}
				</p>
			</div>
		</div>
	);
};

export default CartHeader;
