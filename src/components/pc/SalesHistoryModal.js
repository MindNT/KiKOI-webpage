import React, { useEffect } from 'react';
import { useCartStore } from '../../cartStore';
import { useOrderTimer } from '../../utils/useOrderTimer';

const SALE_TYPE_LABELS = {
	in_store: 'Sucursal',
	pickup: 'PickUp',
	delivery: 'Domicilio',
};

const STATUS_LABELS = {
	completed: 'Completada',
	pending: 'Pendiente',
	in_progress: 'En preparación',
	cancelled: 'Cancelada',
};

const formatDate = (value) => {
	if (!value) return '';
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return String(value);
	return date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
};

const SkeletonRow = () => (
	<div className="p-4 rounded-2xl" style={{ background: '#F5F5F7' }}>
		<div style={{ height: 12, borderRadius: 9999, background: '#E6F0F1', marginBottom: 10 }} />
		<div style={{ height: 10, width: '70%', borderRadius: 9999, background: '#E6F0F1', marginBottom: 8 }} />
		<div style={{ height: 10, width: '45%', borderRadius: 9999, background: '#E6F0F1' }} />
	</div>
);

const SalesHistoryModal = ({ isOpen, onClose }) => {
	const customerId = useCartStore(state => state.customerId);
	const isGuest = useCartStore(state => state.isGuest);
	const data = useCartStore(state => state.salesHistory);
	const loading = useCartStore(state => state.salesHistoryLoading);
	const historyExhausted = useCartStore(state => state.historyExhausted);
	const fetchSalesHistory = useCartStore(state => state.fetchSalesHistory);
	const activeOrderId = useCartStore(state => state.activeOrderId);
	const order = useOrderTimer();

	useEffect(() => {
		if (isOpen && !isGuest && customerId && !data) {
			fetchSalesHistory({ limit: 100, offset: 0 });
		}
	}, [isOpen, isGuest, customerId, data, fetchSalesHistory]);

	if (!isOpen) return null;

	const hasMore = Boolean(
		data?.history?.length &&
		data.total_sales > data.history.length &&
		!historyExhausted
	);

	const handleLoadMore = () => {
		fetchSalesHistory({ limit: 100, offset: data?.history?.length || 0 });
	};

	const handleOpenActiveOrder = () => {
		onClose();
		order.open();
	};

	return (
		<div
			className="fixed inset-0 z-[250] flex items-end justify-center"
			style={{ background: 'rgba(0,0,0,0.38)' }}
			onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
		>
			<style>{`
				@keyframes salesSheetIn { from { transform: translateY(100%); } to { transform: translateY(0); } }
				.sales-sheet { animation: salesSheetIn 340ms cubic-bezier(0.2, 0, 0, 1) forwards; }
			`}</style>

			<div
				className="sales-sheet w-full max-w-[480px] flex flex-col"
				style={{
					height: '88vh',
					background: '#FFFFFF',
					borderTopLeftRadius: 28,
					borderTopRightRadius: 28,
				}}
			>
				<div className="px-6 pt-3 pb-2 flex-shrink-0">
					<div style={{ width: 40, height: 4, borderRadius: 9999, background: '#D2D2D7', margin: '0 auto 14px' }} />
					<div className="flex items-center justify-between">
						<button
							onClick={onClose}
							className="flex items-center gap-1 px-3 py-2 font-semibold text-[13px] active:scale-95 transition-transform"
							style={{ background: '#F5F5F7', color: '#006675', borderRadius: 9999 }}
						>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#006675" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
								<path d="M15 18l-6-6 6-6" />
							</svg>
							Regresar
						</button>
						<h2 style={{ fontFamily: 'Inter', fontSize: 21, fontWeight: 700, color: '#1D1D1F', letterSpacing: '-0.01em', margin: 0 }}>
							Historial de pedidos
						</h2>
					</div>
				</div>

				<div className="flex-1 overflow-y-auto px-6 pb-8">
					{isGuest ? (
						<div className="mt-6 p-6 rounded-3xl text-center" style={{ background: '#F5F5F7' }}>
							<p style={{ fontFamily: 'Inter', fontSize: 15, fontWeight: 700, color: '#1D1D1F', margin: '0 0 6px' }}>
								Inicia sesión para ver tu historial
							</p>
							<p style={{ fontFamily: 'Inter', fontSize: 13, color: '#6E6E73', lineHeight: 1.4, margin: 0 }}>
								Regístrate gratis y guarda todos tus pedidos aquí.
							</p>
						</div>
					) : (
						<>
							{activeOrderId && (
								<button
									onClick={handleOpenActiveOrder}
									className="w-full flex items-center gap-3 p-4 mt-4 text-left active:scale-[0.97] transition-transform"
									style={{ background: '#006675', borderRadius: 20, border: 'none', cursor: 'pointer' }}
								>
									<span className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(255,255,255,0.20)' }}>
										<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
											<circle cx="12" cy="12" r="9" />
											<polyline points="12 7 12 12 15.5 14" />
										</svg>
									</span>
									<span className="min-w-0 flex-1">
										<span style={{ display: 'block', fontFamily: 'Inter', fontSize: 14, fontWeight: 700, color: '#FFFFFF' }}>
											{order.stage === 'preparing'
												? `En preparación · ${order.label}`
												: order.stage === 'ready'
													? 'Pedido listo'
													: 'Esperando confirmación de la tienda'}
										</span>
										<span style={{ display: 'block', fontFamily: 'Inter', fontSize: 11, color: 'rgba(255,255,255,0.85)', marginTop: 2 }}>
											Toca para ver tu ticket
										</span>
									</span>
									<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
										<path d="M9 18l6-6-6-6" />
									</svg>
								</button>
							)}

							{loading && !data && (
								<div className="flex flex-col gap-3 mt-4">
									<SkeletonRow />
									<SkeletonRow />
									<SkeletonRow />
								</div>
							)}

							{data?.history?.length > 0 && (
								<div className="flex flex-col gap-3 mt-4">
									{data.history.map((sale, index) => (
										<div
											key={`${sale.id}-${index}`}
											className="p-4 rounded-2xl"
											style={{ background: '#F5F5F7' }}
										>
											<div className="flex items-start justify-between gap-3">
												<div className="min-w-0">
													<p style={{ fontFamily: 'Inter', fontSize: 14, fontWeight: 700, color: '#1D1D1F', margin: '0 0 3px' }}>
														{sale.code_order || `Pedido ${sale.id}`}
													</p>
													<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: 0 }}>
														{formatDate(sale.sale_date)} · {SALE_TYPE_LABELS[sale.sale_type] || sale.sale_type || 'Sucursal'}
													</p>
												</div>
												<span
													className="px-2.5 py-1 rounded-full flex-shrink-0"
													style={{ background: '#006675', color: '#FFFFFF', fontFamily: 'Inter', fontSize: 10, fontWeight: 700 }}
												>
													{STATUS_LABELS[sale.status] || sale.status || 'Completada'}
												</span>
											</div>
											<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#006675', margin: '12px 0 0' }}>
												{sale.items_count || sale.item_names?.length || 0} {sale.items_count === 1 ? 'artículo' : 'artículos'}
											</p>
											{sale.item_names?.length > 0 && (
												<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', lineHeight: 1.4, margin: '4px 0 0' }}>
													{sale.item_names.join(' · ')}
												</p>
											)}
										</div>
									))}
								</div>
							)}

							{data && data.history.length === 0 && !loading && (
								<div className="p-6 rounded-2xl text-center" style={{ background: '#F5F5F7' }}>
									<p style={{ fontFamily: 'Inter', fontSize: 13, color: '#6E6E73', margin: 0 }}>
										Todavía no tienes pedidos en esta vista.
									</p>
								</div>
							)}

							{hasMore && (
								<button
									onClick={handleLoadMore}
									disabled={loading}
									className="w-full py-3 mt-4 font-semibold text-[14px] active:scale-[0.97] transition-transform disabled:opacity-50"
									style={{ background: '#006675', color: '#FFFFFF', borderRadius: 9999 }}
								>
									{loading ? 'Cargando...' : 'Ver más pedidos'}
								</button>
							)}
						</>
					)}
				</div>
			</div>
		</div>
	);
};

export default SalesHistoryModal;
