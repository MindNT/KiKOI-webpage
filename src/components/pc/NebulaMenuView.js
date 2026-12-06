import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Toaster } from 'sonner';
import Footer from './Footer';
import Billingcar from './Billingcar';
import ProductDetailModal from './ProductDetailModal';
import { fetchNebulaMenu, prepareProductForDetail } from '../../utils/nebulaApi';


const NebulaMenuView = ({ type, title, footerKey }) => {
	const [, setLocation] = useLocation();
	const [categories, setCategories] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [selectedProduct, setSelectedProduct] = useState(null);

	useEffect(() => {
		let cancelled = false;
		setLoading(true);
		setError(null);

		fetchNebulaMenu(type)
			.then(data => { if (!cancelled) setCategories(data); })
			.catch(err => { if (!cancelled) setError(err.message); })
			.finally(() => { if (!cancelled) setLoading(false); });

		return () => { cancelled = true; };
	}, [type]);

	const openProduct = (product) => {
		setSelectedProduct(prepareProductForDetail(product));
	};

	return (
		<>
			<style>{`
				.nebula-row { scrollbar-width: none; -ms-overflow-style: none; }
				.nebula-row::-webkit-scrollbar { display: none; }
			`}</style>
			<Toaster position="top-left" />
			<div className="w-full max-w-[480px] mx-auto h-screen flex flex-col overflow-hidden">
				<header className="flex-shrink-0 z-40 bg-white px-6 pt-6 pb-3">
					<p style={{ fontFamily: 'Inter', fontWeight: 400, fontSize: 12, color: '#6E6E73', margin: '0 0 2px' }}>
						Menú de hoy
					</p>
					<h1 style={{ fontFamily: 'Inter', fontWeight: 700, fontSize: 28, letterSpacing: '-0.02em', color: '#1D1D1F', margin: 0 }}>
						{title}
					</h1>
				</header>

				<main className="flex-1 overflow-y-auto px-4 pt-2 pb-28 scroll-smooth">
					{loading && (
						<div className="flex flex-col gap-7">
							{[0, 1, 2].map(row => (
								<div key={row} className="flex gap-3">
									{[0, 1, 2, 3].map(card => (
										<div key={card} className="flex-shrink-0 rounded-[20px]" style={{ width: 150, height: 150, background: '#F5F5F7' }} />
									))}
								</div>
							))}
						</div>
					)}

					{error && (
						<div className="p-5 mt-2">
							<p style={{ fontFamily: 'Inter', fontWeight: 700, fontSize: 15, color: '#1D1D1F', margin: '0 0 4px' }}>
								No pudimos cargar el menú
							</p>
							<p style={{ fontFamily: 'Inter', fontWeight: 400, fontSize: 13, color: '#6E6E73', margin: 0 }}>
								{error}
							</p>
						</div>
					)}

					{!loading && !error && categories.length === 0 && (
						<p className="text-center pt-10" style={{ fontFamily: 'Inter', fontSize: 14, color: '#6E6E73' }}>
							No hay artículos disponibles por ahora.
						</p>
					)}

					{!loading && !error && categories.map(category => (
						<section key={category.id} className="mb-7">
							<div className="flex items-center justify-between mb-1">
								<h2 style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 21, letterSpacing: '-0.01em', color: '#1D1D1F', margin: 0 }}>
									{category.name}
								</h2>
								<span
								className="flex items-center justify-center flex-shrink-0"
								style={{
									width: 26,
									height: 26,
									borderRadius: 9999,
									background: '#006675',
									color: '#FFFFFF',
									fontFamily: 'Inter',
									fontSize: 12,
									fontWeight: 700,
									fontVariantNumeric: 'tabular-nums',
								}}
							>
									{category.products?.length || 0}
								</span>
							</div>
							{category.description && (
								<p className="mb-3" style={{ fontFamily: 'Inter', fontSize: 13, color: '#6E6E73', margin: '0 0 12px', lineHeight: 1.4 }}>
									{category.description}
								</p>
							)}
							<div
								className="nebula-row flex gap-3 overflow-x-auto pb-2"
								style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}
							>
								{(category.products || []).map(product => (
									<button
										key={product.id}
										onClick={() => openProduct(product)}
										className="flex-shrink-0 text-left active:scale-95 transition-transform"
										style={{ width: 150, scrollSnapAlign: 'start' }}
									>
										<div
											className="relative flex items-center justify-center"
											style={{ width: 150, height: 150, borderRadius: 20, background: '#F5F5F7' }}
										>
											{product.img_url && (
												<img
													src={product.img_url}
													alt={product.name}
													className="object-contain"
													style={{ width: '78%', height: '78%', filter: 'drop-shadow(0px 8px 12px rgba(0,0,0,0.18))' }}
												/>
											)}
											{product.is_featured && (
												<span
													className="absolute top-0 left-0 px-2 py-1"
													style={{ background: '#006675', color: '#FFFFFF', borderRadius: 9999, fontSize: 10, fontWeight: 600 }}
												>
													Destacado
												</span>
											)}
										</div>
										<div className="flex items-start justify-between gap-2 px-1 mt-1">
											<span
												className="line-clamp-2"
												style={{ fontFamily: 'Inter', fontWeight: 400, fontSize: 12, lineHeight: 1.25, color: '#1D1D1F' }}
											>
												{product.name}
											</span>
											<span
												style={{ fontFamily: 'Inter', fontWeight: 800, fontSize: 15, color: '#006675', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
											>
												${Number(product.price).toFixed(2)}
											</span>
										</div>
									</button>
								))}
							</div>
						</section>
					))}
				</main>

				<Footer active={footerKey} setActive={() => {}} onShowEstelares={() => setLocation('/menu')} />
				<Billingcar />

				<ProductDetailModal
					isOpen={!!selectedProduct}
					item={selectedProduct}
					variants={selectedProduct?.variantsMap}
					variantsIds={selectedProduct?.variantsIdsMap}
					requiredVariants={selectedProduct?.requiredVariants}
					defaultSelections={selectedProduct?.defaultSelections}
					onClose={() => setSelectedProduct(null)}
				/>

			</div>
		</>
	);
};

export default NebulaMenuView;
