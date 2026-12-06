import React, { useState } from 'react';
import { useCartStore } from '../../cartStore';
import DiscountTag from '../../utils/DiscountTag';
import { useOverlayRegistration } from '../../utils/useOverlayRegistration';

/**
 * ProductCardDescription - Full product detail bottom sheet.
 * Props:
 * - id, name, price, img, description, atributo_1, atributo_2, apply_promotions
 * - isOpen: boolean
 * - onClose: function
 * - onAdd: function (callback for add to cart)
 */
const ProductCardDescription = ({ id, name, price, img, description, atributo_1, atributo_2, apply_promotions, isOpen, onClose, onAdd }) => {
	useOverlayRegistration(isOpen);
	const [quantity, setQuantity] = useState(1);
	const [closing, setClosing] = useState(false);
	const storeOpen = useCartStore(state => state.storeOpen);

	const handleClose = () => {
		setClosing(true);
		setTimeout(() => {
			onClose();
			setClosing(false);
			setQuantity(1);
		}, 280);
	};

	const handleAddToCart = () => {
		if (storeOpen && onAdd && quantity > 0) {
			onAdd({ id, name, price, img, qty: quantity });
			handleClose();
		}
	};

	if (!isOpen) return null;

	const unitPrice = Number(price) || 0;
	const total = unitPrice * quantity;
	const hasPromo = apply_promotions === 1 || apply_promotions === true;

	return (
		<div
			onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
			className="fixed inset-0 z-[9999] flex items-end justify-center"
			style={{ background: 'rgba(0,0,0,0.42)', opacity: closing ? 0 : 1, transition: 'opacity 280ms ease' }}
		>
			<style>{`
				@keyframes pcdSheetUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
				@keyframes pcdSheetDown { from { transform: translateY(0); } to { transform: translateY(100%); } }
				.pcd-sheet { animation: pcdSheetUp 340ms cubic-bezier(0.16, 1, 0.3, 1) forwards; }
				.pcd-sheet-out { animation: pcdSheetDown 280ms cubic-bezier(0.4, 0, 1, 1) forwards; }
				@keyframes pcdShine { 0% { transform: translateX(-120%) skewX(-20deg); } 100% { transform: translateX(220%) skewX(-20deg); } }
				.pcd-shine { animation: pcdShine 3.4s ease-in-out infinite; }
			`}</style>

			<div
				className={closing ? 'pcd-sheet-out w-full max-w-[480px] flex flex-col' : 'pcd-sheet w-full max-w-[480px] flex flex-col'}
				style={{
					background: '#FFFFFF',
					borderTopLeftRadius: 30,
					borderTopRightRadius: 30,
					height: '95vh',
					boxShadow: '0 -14px 44px rgba(0,0,0,0.18)',
					overflow: 'hidden',
				}}
			>
				{/* Grabber + navigation */}
				<div className="flex-shrink-0 pt-3 px-5">
					<div
						style={{ width: 40, height: 4, borderRadius: 9999, background: '#D2D2D7', margin: '0 auto 14px' }}
					/>
					<div className="flex items-center justify-between">
						<button
							onClick={handleClose}
							className="flex items-center gap-2 px-4 py-2 text-white font-semibold text-[13px] active:scale-95 transition-transform"
							style={{ background: '#006675', borderRadius: 9999 }}
						>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
								<path d="M15 18l-6-6 6-6" />
							</svg>
							Regresar
						</button>
						<span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6E6E73' }}>
							Detalle del artículo
						</span>
					</div>
				</div>

				{/* Scrollable detail */}
				<div className="flex-1 overflow-y-auto px-5 pt-4 pb-8">
					{/* Hero image */}
					<div
						className="relative flex items-center justify-center overflow-hidden"
						style={{
							width: '100%',
							height: 280,
							borderRadius: 28,
							background: '#F5F5F7',
							boxShadow: 'inset 0 0 32px rgba(255,255,255,0.7)',
						}}
					>
						<div
							className="pcd-shine pointer-events-none"
							style={{
								position: 'absolute',
								top: 0,
								left: 0,
								width: '40%',
								height: '100%',
								background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)',
								zIndex: 2,
							}}
						/>
						{hasPromo && (
							<div className="absolute top-3 left-3 z-10">
								<DiscountTag />
							</div>
						)}
						<img
							src={img}
							alt={name}
							className="object-contain"
							style={{ width: '78%', height: '78%', filter: 'drop-shadow(0px 12px 18px rgba(0,0,0,0.16))', zIndex: 1 }}
						/>
					</div>

					{/* Identity */}
					<div className="mt-5">
						<h1
							style={{
								fontFamily: 'Inter, sans-serif',
								fontWeight: 700,
								fontSize: 26,
								lineHeight: 1.2,
								letterSpacing: '-0.02em',
								color: '#1D1D1F',
								margin: 0,
							}}
						>
							{name}
						</h1>
						{description && (
							<p
								style={{
									fontFamily: 'Inter, sans-serif',
									fontWeight: 400,
									fontSize: 14,
									lineHeight: 1.5,
									color: '#6E6E73',
									margin: '8px 0 0',
								}}
							>
								{description}
							</p>
						)}
					</div>

					{/* Ingredients */}
					{(atributo_1 || atributo_2) && (
						<div className="mt-6">
							<span
								style={{
									fontFamily: 'Inter, sans-serif',
									fontWeight: 600,
									fontSize: 11,
									letterSpacing: '0.08em',
									textTransform: 'uppercase',
									color: '#6E6E73',
								}}
							>
								Ingredientes
							</span>
							<div className="flex flex-wrap gap-2 mt-3">
								{[atributo_1, atributo_2].filter(Boolean).map((attr, index) => (
									<span
										key={index}
										className="px-4 py-2"
										style={{
											fontFamily: 'Inter, sans-serif',
											fontWeight: 600,
											fontSize: 13,
											color: '#006675',
											background: '#F5F5F7',
											borderRadius: 9999,
										}}
									>
										{attr}
									</span>
								))}
							</div>
						</div>
					)}

					{/* Quantity */}
					<div className="mt-6 flex items-center justify-between">
						<span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 14, color: '#6E6E73' }}>
							Cantidad
						</span>
						<div className="flex items-center gap-3">
							<button
								onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
								disabled={quantity <= 1}
								className="w-9 h-9 flex items-center justify-center rounded-full text-white active:scale-95 transition-transform disabled:opacity-40"
								style={{ background: '#006675' }}
								aria-label="Restar"
							>
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round">
									<path d="M5 12h14" />
								</svg>
							</button>
							<span
								className="flex items-center justify-center"
								style={{
									minWidth: 52,
									height: 36,
									padding: '0 12px',
									borderRadius: 9999,
									background: '#F5F5F7',
									fontFamily: 'Inter, sans-serif',
									fontWeight: 700,
									fontSize: 15,
									color: '#006675',
									fontVariantNumeric: 'tabular-nums',
								}}
							>
								{quantity}
							</span>
							<button
								onClick={() => setQuantity(prev => prev + 1)}
								className="w-9 h-9 flex items-center justify-center rounded-full text-white active:scale-95 transition-transform"
								style={{ background: '#006675' }}
								aria-label="Sumar"
							>
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round">
									<path d="M12 5v14M5 12h14" />
								</svg>
							</button>
						</div>
					</div>
				</div>

				{/* Fixed purchase bar */}
				<div
					className="flex-shrink-0 px-5 pt-4 pb-8"
					style={{ background: '#FFFFFF', boxShadow: '0 -8px 28px rgba(0,0,0,0.06)' }}
				>
					<div className="flex items-center justify-between gap-4">
						<div className="flex flex-col">
							<span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: 12, color: '#6E6E73', marginBottom: 4 }}>
								Total
							</span>
							<span
								style={{
									fontFamily: 'Inter, sans-serif',
									fontWeight: 800,
									fontSize: 30,
									lineHeight: 1,
									letterSpacing: '-0.02em',
									color: '#006675',
									fontVariantNumeric: 'tabular-nums',
								}}
							>
								${total.toFixed(2)}
							</span>
						</div>
						<button
							onClick={handleAddToCart}
							disabled={!storeOpen}
							className="flex-1 h-12 text-white font-semibold text-[15px] active:scale-[0.97] transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
							style={{ background: '#006675', borderRadius: 9999 }}
						>
							Agregar al pedido
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ProductCardDescription;
