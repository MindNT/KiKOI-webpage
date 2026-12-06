import React from 'react';

/**
 * ProductCardCart - Artículo único dentro del carrito, sobre fondo azul sólido.
 */
const ProductCardCart = ({ item, onDelete }) => {
	return (
		<div className="p-4 mb-4" style={{ background: '#006675', borderRadius: 20 }}>
			<div className="flex items-start gap-4">
				<div
					className="flex-shrink-0 flex items-center justify-center"
					style={{ width: 76, height: 76, borderRadius: 18, background: 'rgba(255,255,255,0.22)' }}
				>
					<img src={item.img} alt={item.name} className="object-contain" style={{ width: '78%', height: '78%' }} />
				</div>

				<div className="flex-1 min-w-0">
					<div className="flex items-start justify-between gap-2">
						<h3 style={{ fontFamily: 'Inter', fontSize: 16, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2, margin: '0 0 4px' }}>
							{item.name}
						</h3>
						<button
							onClick={() => onDelete(item.cartItemId || item.id)}
							className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full active:scale-95 transition-transform"
							style={{ background: 'rgba(255,255,255,0.18)' }}
							aria-label={`Eliminar ${item.name}`}
						>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
								<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
							</svg>
						</button>
					</div>

					{item.variants?.length > 0 && (
						<div className="flex flex-wrap gap-1.5 mb-2">
							{item.variants.map((variant, index) => (
								<span
									key={`${variant.category}-${variant.option}-${index}`}
									className="px-2.5 py-1"
									style={{ background: 'rgba(255,255,255,0.20)', color: '#FFFFFF', borderRadius: 9999, fontFamily: 'Inter', fontSize: 11, fontWeight: 600 }}
								>
									{variant.option}
								</span>
							))}
						</div>
					)}

					<div className="flex items-center justify-between gap-2">
						{item.isReward ? (
							<span className="flex items-baseline gap-2">
								<span style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.75)', textDecoration: 'line-through', fontVariantNumeric: 'tabular-nums' }}>
									${Number(item.rewardValue).toFixed(2)}
								</span>
								<span style={{ fontFamily: 'Inter', fontSize: 18, fontWeight: 800, color: '#FFFFFF' }}>
									GRATIS
								</span>
							</span>
						) : (
							<span style={{ fontFamily: 'Inter', fontSize: 18, fontWeight: 800, color: '#FFFFFF', fontVariantNumeric: 'tabular-nums' }}>
								${Number(item.price).toFixed(2)}
							</span>
						)}
						<span style={{ fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>
							{item.isReward ? 'Regalo de membresía' : '1 artículo'}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ProductCardCart;
