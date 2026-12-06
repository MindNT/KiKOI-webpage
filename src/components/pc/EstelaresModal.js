import React, { useState, useEffect } from 'react';
import ProductDetailModal from './ProductDetailModal';
import { fetchDestacados, prepareProductForDetail } from '../../utils/nebulaApi';
import { useOverlayRegistration } from '../../utils/useOverlayRegistration';

const EstelaresModal = ({ isOpen, onClose }) => {
	useOverlayRegistration(isOpen);
	const [closing, setClosing] = useState(false);
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const [selectedProduct, setSelectedProduct] = useState(null);

	useEffect(() => {
		if (!isOpen) return undefined;
		let cancelled = false;
		setClosing(false);
		setLoading(true);
		setError('');
		setItems([]);

		fetchDestacados()
			.then(data => { if (!cancelled) setItems(data); })
			.catch(err => { if (!cancelled) setError(err.message || 'No pudimos cargar los estelares.'); })
			.finally(() => { if (!cancelled) setLoading(false); });

		return () => { cancelled = true; };
	}, [isOpen]);

	const handleClose = () => {
		setClosing(true);
		setTimeout(() => onClose(), 280);
	};

	if (!isOpen) return null;

	return (
		<>
			<div
				onClick={(e) => { if (e.target === e.currentTarget && !selectedProduct) handleClose(); }}
				className="fixed inset-0 z-[10000] flex items-end justify-center"
				style={{ background: 'rgba(0,0,0,0.35)', opacity: closing ? 0 : 1, transition: 'opacity 280ms ease' }}
			>
				<style>{`
					@keyframes estelaresSheetUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
					.estelares-sheet { animation: estelaresSheetUp 320ms cubic-bezier(0.16, 1, 0.3, 1) forwards; }
					@keyframes estelaresSheetDown { from { transform: translateY(0); } to { transform: translateY(100%); } }
					.estelares-sheet-out { animation: estelaresSheetDown 280ms cubic-bezier(0.4, 0, 1, 1) forwards; }

					@keyframes kikoiShine { 0% { transform: translateX(-120%) skewX(-20deg); } 100% { transform: translateX(220%) skewX(-20deg); } }
					.kikoi-shine { animation: kikoiShine 2.8s ease-in-out infinite; }

					@keyframes estelarGlow {
						0%, 100% { box-shadow: 0 6px 20px rgba(0, 102, 117,0.10), 0 0 0 1px rgba(0, 102, 117,0.14); }
						50% { box-shadow: 0 10px 30px rgba(0, 102, 117,0.28), 0 0 0 1px rgba(0, 102, 117,0.40); }
					}
					.estelar-card { animation: estelarGlow 3s ease-in-out infinite; }

					@keyframes estelarTwinkle {
						0%, 100% { opacity: 0; transform: scale(0.4) rotate(-20deg); }
						50% { opacity: 0.95; transform: scale(1) rotate(15deg); }
					}
					.estelar-sparkle {
						position: absolute;
						z-index: 4;
						color: #006675;
						text-shadow: 0 0 8px rgba(255,255,255,0.95);
						pointer-events: none;
						animation: estelarTwinkle 2.4s ease-in-out infinite;
					}
				`}</style>

				<div
					className={closing ? 'estelares-sheet-out w-full max-w-[480px] flex flex-col' : 'estelares-sheet w-full max-w-[480px] flex flex-col'}
					style={{
						background: '#FFFFFF',
						borderTopLeftRadius: 28,
						borderTopRightRadius: 28,
						maxHeight: '95vh',
						boxShadow: '0 -12px 40px rgba(0,0,0,0.12)',
					}}
				>
					{/* Header */}
					<div className="flex items-center justify-between px-5 pt-5 pb-3 flex-shrink-0">
						<div>
							<span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 11, color: '#6E6E73', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
								Edición limitada
							</span>
							<h1 style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, sans-serif', fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em', color: '#1D1D1F', margin: 0 }}>
								Estelares del día
							</h1>
						</div>
						<button
							onClick={handleClose}
							className="px-4 py-2 text-white font-semibold text-[13px] active:scale-95 transition-transform"
							style={{ background: '#006675', borderRadius: 9999 }}
						>
							Regresar
						</button>
					</div>

					{/* Body */}
					<div className="flex-1 overflow-y-auto px-4 pb-6">
						{loading && (
							<div className="grid grid-cols-2 gap-3">
								{[0, 1, 2, 3].map(index => (
									<div key={index} style={{ borderRadius: 24, background: '#F5F5F7', padding: 8 }}>
										<div style={{ width: '100%', height: 150, borderRadius: 20, background: '#EDEDF0' }} />
										<div style={{ height: 10, borderRadius: 9999, background: '#EDEDF0', marginTop: 12 }} />
									</div>
								))}
							</div>
						)}

						{!loading && error && (
							<div className="p-5 text-center" style={{ background: '#F5F5F7', borderRadius: 20 }}>
								<p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#1D1D1F', margin: '0 0 4px' }}>
									No pudimos cargar los estelares
								</p>
								<p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#6E6E73', margin: 0 }}>{error}</p>
							</div>
						)}

						{!loading && !error && items.length === 0 && (
							<div className="flex items-center justify-center h-full">
								<p style={{ color: '#6E6E73', fontFamily: 'Inter, sans-serif' }}>No hay estelares disponibles hoy.</p>
							</div>
						)}

						{!loading && !error && items.length > 0 && (
							<div className="grid grid-cols-2 gap-3">
								{items.map(item => (
									<button
										key={item.id}
										onClick={() => setSelectedProduct(prepareProductForDetail(item))}
										className="estelar-card w-full text-left p-2 active:scale-95 transition-transform"
										style={{
											minWidth: 0,
											borderRadius: 24,
											background: '#FFFFFF',
										}}
									>
										<div
											className="relative flex items-center justify-center overflow-hidden pointer-events-none"
											style={{
												width: '100%',
												height: 150,
												borderRadius: 20,
												background: '#F5F5F7',
												boxShadow: 'inset 0 0 22px rgba(255,255,255,0.7)',
											}}
										>
											<div
												className="kikoi-shine pointer-events-none"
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
											<span className="estelar-sparkle" style={{ top: 16, right: 20, fontSize: 18, animationDelay: '0.3s' }}>✦</span>
											<span className="estelar-sparkle" style={{ bottom: 20, left: 18, fontSize: 12, animationDelay: '1.1s' }}>✦</span>
											<span className="estelar-sparkle" style={{ top: 58, right: 34, fontSize: 10, animationDelay: '1.8s' }}>✦</span>
											<span
												className="absolute z-10 flex items-center gap-1"
												style={{
													top: 8,
													left: 8,
													padding: '3px 8px',
													borderRadius: 9999,
													background: '#006675',
													color: '#FFFFFF',
													fontSize: 9,
													fontWeight: 700,
													letterSpacing: '0.04em',
													textTransform: 'uppercase',
													boxShadow: '0 2px 8px rgba(0, 102, 117,0.35)',
												}}
											>
												<svg width="10" height="10" viewBox="0 0 24 24" fill="#FFFFFF">
													<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8L12 2z" />
												</svg>
												Estelar
											</span>
											{item.img_url && (
												<img
													src={item.img_url}
													alt={item.name}
													className="object-contain"
													style={{ width: '78%', height: '78%', filter: 'drop-shadow(0px 8px 12px rgba(0, 0, 0, 0.12))' }}
												/>
											)}
										</div>

										<div className="flex items-start justify-between gap-2 px-1 mt-2">
											<span
												className="line-clamp-2"
												style={{ fontFamily: 'Inter, sans-serif', fontWeight: 400, fontSize: 12, lineHeight: 1.25, color: '#1D1D1F' }}
											>
												{item.name}
											</span>
											<span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 15, color: '#006675', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
												${Number(item.price).toFixed(2)}
											</span>
										</div>
									</button>
								))}
							</div>
						)}
					</div>
				</div>
			</div>

			<ProductDetailModal
				isOpen={!!selectedProduct}
				item={selectedProduct}
				variants={selectedProduct?.variantsMap}
				variantsIds={selectedProduct?.variantsIdsMap}
				requiredVariants={selectedProduct?.requiredVariants}
				defaultSelections={selectedProduct?.defaultSelections}
				onClose={() => setSelectedProduct(null)}
			/>
		</>
	);
};

export default EstelaresModal;
