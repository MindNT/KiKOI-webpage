import React, { useEffect, useState, useMemo } from 'react';
import { useLocation } from 'wouter';
import Footer from '../components/pc/Footer';
import Billingcar from '../components/pc/Billingcar';
import ProductCardMenu from '../components/pc/ProductCardMenu';
import PrimaryButton from '../utils/PrimaryButton';
import PrimaryRounded from '../utils/PrimaryRounded';
import PrimaryIconButton from '../utils/PrimaryIconButton';
import Posters from '../components/pc/Posters';
import PopularCard from '../components/pc/PopularCard';
import ProductDetailModal from '../components/pc/ProductDetailModal';
import { PROMOS_CATEGORY_ID } from '../components/pc/CarouselTag';
import { fetchMasVendidos, prepareProductForDetail } from '../utils/nebulaApi';
import InstallPWA from '../utils/InstallPWA';
import ModalVariants from '../components/pc/ModalVariants';
import EstelaresModal from '../components/pc/EstelaresModal';
import { useCartStore } from '../cartStore';
import { Toaster, toast } from 'sonner';

const addToCart = (item) => {
	useCartStore.getState().addToCart(item);
	toast(
		<div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
			<span style={{ fontWeight: 700, fontSize: '14px', lineHeight: '18px' }}>Agregado</span>
			<span style={{ fontWeight: 400, fontSize: '13px', lineHeight: '17px', opacity: 0.9 }}>
				{item.name} ha sido agregado al carrito
			</span>
		</div>,
		{
			position: 'top-left',
			duration: 2000,
			icon: false,
			style: {
				background: '#006675',
				color: 'rgba(255,255,255,0.95)',
				fontFamily: 'Inter, sans-serif',
				borderRadius: '12px',
				border: 'none',
				boxShadow: '0 4px 16px rgba(0, 102, 117,0.4)',
				alignItems: 'flex-start',
			},
		}
	);
};

const Menu = () => {
	const [, setLocation] = useLocation();
	const [categories, setCategories] = useState([]);
	const [menuItems, setMenuItems] = useState([]);
	const [selectedCategoryId, setSelectedCategoryId] = useState(PROMOS_CATEGORY_ID);
	const [isSearchOpen, setIsSearchOpen] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');
	const [isMobile, setIsMobile] = useState(false);
	const [selectedItemForVariants, setSelectedItemForVariants] = useState(null);
	const [showEstelares, setShowEstelares] = useState(false);
	const [footerActive, setFooterActive] = useState('home');
	const [selectedPopular, setSelectedPopular] = useState(null);
	const [masVendidos, setMasVendidos] = useState([]);
	const estelaresShown = useCartStore(state => state.estelaresShown);
	const markEstelaresShown = useCartStore(state => state.markEstelaresShown);

	const handleAddToCartRequest = (item) => {
		setSelectedItemForVariants({ ...item, qty: item.qty || 1 });
	};


	// Detectar móvil
	useEffect(() => {
		const checkIsMobile = () => {
			const isSmall = window.innerWidth <= 768;
			setIsMobile(isSmall);
		};
		checkIsMobile();
		window.addEventListener('resize', checkIsMobile);
		return () => window.removeEventListener('resize', checkIsMobile);
	}, []);

	// Store data
	const customerName = useCartStore(state => state.customerName);
	const customerId = useCartStore(state => state.customerId);
	const isGuest = useCartStore(state => state.isGuest);
	const pointsBalance = useCartStore(state => Number(state.customer?.points_balance) || 0);
	const setCartOpen = useCartStore(state => state.setCartOpen);
	const registered = Boolean(customerId) && !isGuest;
	const cartCount = useCartStore(state => state.cart.reduce((sum, i) => sum + i.qty, 0));

	// Fetch Data
	const fetchMenuItems = () => {
		const today = new Date();
		const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

		fetch(`https://kikoi-management.mindnt.com.mx/items/get-items-day?day=${formattedDate}`)
			.then(res => res.json())
			.then(data => {
				if (data.status === 'success' && Array.isArray(data.data)) {
					const normalizedItems = data.data.map(item => ({
						...item,
						name: item.Nombre || item.name,
						atributo_1: item.Atributo_1 || item.atributo_1,
						atributo_2: item.Atributo_2 || item.atributo_2
					}));
					setMenuItems(normalizedItems);
				}
			})
			.catch(err => console.error('Error fetching items:', err));
	};

	const fetchCategories = () => {
		fetch('https://kikoi-management.mindnt.com.mx/items/categories')
			.then(res => res.json())
			.then(data => {
				if (data.status === 'success' && Array.isArray(data.data)) {
					const activeCats = data.data.filter(cat => cat.is_active);
					setCategories(activeCats);
					if (activeCats.length > 0 && !selectedCategoryId) {
						setSelectedCategoryId(activeCats[0].id);
					}
				}
			})
			.catch(err => console.error('Error fetching categories:', err));
	};

	useEffect(() => {
		fetchCategories();
		fetchMenuItems();
		fetchMasVendidos()
			.then(data => setMasVendidos(data))
			.catch(err => console.error('Error fetching mas vendidos:', err));
		const intervalId = setInterval(fetchMenuItems, 5000);
		return () => clearInterval(intervalId);
	}, []);

	// Filtering
	const filteredItems = useMemo(() => {
		let items = menuItems;

		// Search overrides category filter
		if (searchTerm.trim()) {
			return items.filter(item =>
				item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
			);
		}

		// Virtual Promociones category: show items with apply_promotions === 1
		if (selectedCategoryId === PROMOS_CATEGORY_ID) {
			return items.filter(item => item.apply_promotions === 1 || item.apply_promotions === true);
		}

		if (selectedCategoryId) {
			return items.filter(item => item.category_id === selectedCategoryId);
		}

		return [];
	}, [menuItems, selectedCategoryId, searchTerm]);

	const selectedCategoryName = categories.find(c => c.id === selectedCategoryId)?.name || 'Menú';

	const popularItems = useMemo(() => masVendidos.map(item => ({
		...item,
		img: item.img_url || item.img,
	})), [masVendidos]);

	const featuredItems = useMemo(() => {
		return menuItems.filter(item => item.apply_promotions === 1 || item.apply_promotions === true);
	}, [menuItems]);

	useEffect(() => {
		if (menuItems.length === 0) return;
		if (featuredItems.length === 0) return;
		if (estelaresShown) return;
		markEstelaresShown();
		setShowEstelares(true);
	}, [menuItems, featuredItems, estelaresShown, markEstelaresShown]);

	return (
		<>
			<Toaster position="top-left" />
			{/* Responsive container: full-width on tablet, centered on very wide screens */}
			<div className="w-full max-w-[900px] mx-auto h-screen overflow-hidden">
				<div className="h-screen relative flex flex-col overflow-hidden">

					{/* Custom Header */}
					<header className="flex-shrink-0 z-40 bg-white px-0 pt-4 pb-1 transition-all duration-300">
						<div className="flex items-center justify-between gap-3 mb-4 px-6">
							<div className="flex flex-col min-w-0" style={{ gap: '2px' }}>
								<p
									style={{
										fontFamily: 'Inter',
										fontWeight: 400,
										fontSize: '12px',
										lineHeight: '15px',
										color: '#6E6E73',
										margin: 0,
									}}
								>
									Bienvenido
								</p>
								<div className="flex flex-col items-start gap-1.5 min-w-0">
									<h1
										className="truncate"
										style={{
											fontFamily: 'Inter',
											fontWeight: 700,
											fontSize: '22px',
											lineHeight: '27px',
											color: '#1D1D1F',
											margin: 0,
										}}
									>
										{customerName || 'Invitado'}
									</h1>
									{registered && (
										<span
											className="flex-shrink-0"
											style={{
												fontFamily: 'Inter',
												fontWeight: 700,
												fontSize: '12px',
												color: '#006675',
												background: 'rgba(0, 102, 117, 0.12)',
												borderRadius: 9999,
												padding: '4px 10px',
												fontVariantNumeric: 'tabular-nums',
											}}
										>
											{pointsBalance} pts
										</span>
									)}
								</div>
							</div>

							<button
								onClick={() => setLocation('/membresia')}
								className="flex-shrink-0 flex items-center gap-2 active:scale-95 transition-transform"
								style={{
									fontFamily: 'Inter',
									fontSize: 13,
									fontWeight: 700,
									color: '#FFFFFF',
									background: '#006675',
									border: 'none',
									borderRadius: 9999,
									boxShadow: '0 8px 24px rgba(0, 102, 117, 0.30)',
									padding: '9px 14px',
								}}
							>
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
									<rect x="2" y="5" width="20" height="14" rx="3" />
									<path d="M2 10h20" />
									<path d="M6 15h4" />
								</svg>
								Membresía
							</button>
						</div>
					</header >

					{/* Posters Carousel */}
					<Posters />

					{/* Populares */}
					<div className="px-4 py-2 flex items-center justify-between flex-shrink-0">
						<h2 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 20, color: '#1D1D1F', margin: 0, letterSpacing: '-0.01em' }}>
							Más vendidos
						</h2>
						<button
							onClick={() => setLocation('/bebidas')}
							className="px-5 py-2 text-white font-semibold text-[14px] active:scale-95 transition-transform"
							style={{ background: '#006675', borderRadius: 9999 }}
						>
							Ver más
						</button>
					</div>
					<div className="px-4 pt-2 pb-28 flex flex-col gap-4 flex-1 overflow-y-auto min-h-0 scroll-smooth" style={{ scrollBehavior: 'smooth' }}>
						{popularItems.map(item => (
							<PopularCard key={item.id} {...item} onClick={() => setSelectedPopular(prepareProductForDetail(item))} />
						))}
					</div>

					{/* Product grid removed from this view */}

					{/* Footer Fixed */}
					<Footer active={footerActive} setActive={setFooterActive} onShowEstelares={() => { setFooterActive('specials'); setShowEstelares(true); }} />

					{/* Sidebars/Modals */}
					< Billingcar />
					<ModalVariants
						isOpen={!!selectedItemForVariants}
						item={selectedItemForVariants}
						onClose={() => setSelectedItemForVariants(null)}
						onConfirm={(itemWithVariants) => {
							setSelectedItemForVariants(null);
							addToCart(itemWithVariants);
						}}
					/>

					<EstelaresModal
						isOpen={showEstelares}
						onClose={() => { setShowEstelares(false); setFooterActive('home'); }}
					/>

					<ProductDetailModal
						isOpen={!!selectedPopular}
						item={selectedPopular}
						variants={selectedPopular?.variantsMap}
						variantsIds={selectedPopular?.variantsIdsMap}
						requiredVariants={selectedPopular?.requiredVariants}
						defaultSelections={selectedPopular?.defaultSelections}
						onClose={() => setSelectedPopular(null)}
					/>

				</div >
			</div>
		</>
	);
};

export default Menu;
