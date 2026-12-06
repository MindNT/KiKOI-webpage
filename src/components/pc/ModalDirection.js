import React, { useEffect, useMemo, useState } from 'react';
import { fetchDeliveryLocations } from '../../utils/nebulaApi';
import { useOverlayRegistration } from '../../utils/useOverlayRegistration';

const inputStyle = {
	background: '#F5F5F7',
	borderRadius: 14,
	fontFamily: 'Inter',
	fontSize: 14,
	color: '#1D1D1F',
};

const labelStyle = {
	fontFamily: 'Inter',
	fontSize: 11,
	fontWeight: 700,
	letterSpacing: '0.06em',
	textTransform: 'uppercase',
	color: '#6E6E73',
	margin: '0 0 6px',
};

const ModalDirection = ({ isOpen, onClose, onConfirm }) => {
	useOverlayRegistration(isOpen);
	const [locations, setLocations] = useState([]);
	const [loadingLocations, setLoadingLocations] = useState(false);
	const [locationsError, setLocationsError] = useState('');
	const [reloadToken, setReloadToken] = useState(0);
	const [selectedId, setSelectedId] = useState('');
	const [formData, setFormData] = useState({
		calle: '',
		num: '',
		cruzamientos: '',
		referencias: '',
		telefono: '',
		quienRecibe: '',
	});

	const selectedLocation = useMemo(
		() => locations.find(location => String(location.id) === String(selectedId)) || null,
		[locations, selectedId]
	);
	const cost = Number(selectedLocation?.delivery_cost) || 0;

	useEffect(() => {
		if (!isOpen) return undefined;

		let active = true;
		setLoadingLocations(true);
		setLocationsError('');

		fetchDeliveryLocations()
			.then(list => {
				if (!active) return;
				setLocations(list);
				setSelectedId(previous =>
					list.some(location => String(location.id) === String(previous)) ? previous : ''
				);
			})
			.catch(error => {
				if (!active) return;
				setLocations([]);
				setSelectedId('');
				setLocationsError(error?.message || 'No se pudieron cargar las ubicaciones de entrega.');
			})
			.finally(() => {
				if (active) setLoadingLocations(false);
			});

		return () => {
			active = false;
		};
	}, [isOpen, reloadToken]);

	if (!isOpen) return null;

	const handleLocationChange = (event) => {
		setSelectedId(event.target.value);
	};

	const handleChange = (event) => {
		setFormData(prev => ({ ...prev, [event.target.name]: event.target.value }));
	};

	const handleSubmit = () => {
		if (!selectedLocation) return;

		const { calle, num, cruzamientos, referencias, telefono, quienRecibe } = formData;
		const addressParts = [`Zona de entrega: ${selectedLocation.name}`];
		if (calle) addressParts.push(`Calle: ${calle.trim()}`);
		if (num) addressParts.push(`Núm: ${num.trim()}`);
		if (cruzamientos) addressParts.push(`Cruzamientos: ${cruzamientos.trim()}`);
		if (referencias) addressParts.push(`Referencias: ${referencias.trim()}`);
		if (telefono) addressParts.push(`Teléfono de entrega: ${telefono.trim()}`);
		if (quienRecibe) addressParts.push(`Recibe: ${quienRecibe.trim()}`);

		onConfirm(addressParts.join(', '), selectedLocation);
	};

	return (
		<div className="fixed inset-0 z-[200] flex items-end justify-center" style={{ background: 'rgba(0,0,0,0.38)' }}>
			<style>{`
				@keyframes directionSheetIn { from { transform: translateY(100%); } to { transform: translateY(0); } }
				.direction-sheet { animation: directionSheetIn 320ms cubic-bezier(0.16, 1, 0.3, 1) forwards; }
			`}</style>

			<div
				className="direction-sheet w-full max-w-[480px] flex flex-col"
				style={{
					maxHeight: '92vh',
					background: '#FFFFFF',
					borderTopLeftRadius: 28,
					borderTopRightRadius: 28,
					boxShadow: '0 -12px 40px rgba(0,0,0,0.14)',
				}}
			>
				<div className="flex-shrink-0 px-6 pt-3 pb-2">
					<div style={{ width: 40, height: 4, borderRadius: 9999, background: '#D2D2D7', margin: '0 auto 14px' }} />
					<div className="flex items-center justify-between">
						<h3 style={{ fontFamily: 'Inter', fontSize: 21, fontWeight: 700, color: '#1D1D1F', letterSpacing: '-0.02em', margin: 0 }}>
							Dirección de envío
						</h3>
						<button
							onClick={onClose}
							className="px-4 py-2 text-white font-semibold text-[13px] active:scale-95 transition-transform"
							style={{ background: '#006675', borderRadius: 9999 }}
						>
							Regresar
						</button>
					</div>
				</div>

				<div className="flex-1 overflow-y-auto px-6 pb-6">
					<div className="mb-4">
						<p style={labelStyle}>Ubicación de entrega</p>

						{loadingLocations ? (
							<div className="space-y-2" aria-label="Cargando ubicaciones de entrega">
								<style>{`
									@keyframes locationSkeleton { from { opacity: 0.55; } to { opacity: 1; } }
									.location-skeleton { animation: locationSkeleton 900ms ease-in-out infinite alternate; }
								`}</style>
								<div className="location-skeleton w-full h-12" style={{ background: '#F5F5F7', borderRadius: 14 }} />
								<div className="location-skeleton w-2/3 h-3" style={{ background: '#F5F5F7', borderRadius: 9999 }} />
							</div>
						) : (
							<>
								<select
									value={selectedId}
									onChange={handleLocationChange}
									disabled={!locations.length}
									className="w-full h-12 px-4 outline-none disabled:opacity-60"
									style={inputStyle}
								>
									<option value="">
										{locations.length ? 'Selecciona tu ubicación...' : 'Sin ubicaciones disponibles'}
									</option>
									{locations.map(location => (
										<option key={location.id} value={location.id}>{location.name}</option>
									))}
								</select>

								{locationsError && (
									<div className="mt-3 p-3" style={{ background: '#F5F5F7', borderRadius: 14 }}>
										<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#1D1D1F', margin: '0 0 8px', lineHeight: 1.4 }}>
											{locationsError}
										</p>
										<button
											onClick={() => setReloadToken(token => token + 1)}
											className="px-3 py-1.5 text-white font-semibold text-[12px] active:scale-95 transition-transform"
											style={{ background: '#006675', borderRadius: 9999 }}
										>
											Reintentar
										</button>
									</div>
								)}

								{!locationsError && !locations.length && (
									<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: '8px 0 0', lineHeight: 1.4 }}>
										Aún no hay zonas de entrega configuradas.
									</p>
								)}
							</>
						)}
					</div>

					{selectedLocation && (
						<div className="space-y-3">
							<div className="py-3 px-4" style={{ background: '#F5F5F7', borderRadius: 16 }}>
								<div className="flex items-center justify-between gap-3">
									<div className="min-w-0">
										<p style={{ ...labelStyle, margin: '0 0 2px' }}>Zona seleccionada</p>
										<p style={{ fontFamily: 'Inter', fontSize: 14, fontWeight: 700, color: '#1D1D1F', margin: 0 }}>
											{selectedLocation.name}
										</p>
										{selectedLocation.notes && (
											<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: '3px 0 0', lineHeight: 1.35 }}>
												{selectedLocation.notes}
											</p>
										)}
									</div>
									<p style={{ fontFamily: 'Inter', fontSize: 14, fontWeight: 700, color: '#006675', margin: 0, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
										${cost.toFixed(2)}
									</p>
								</div>
							</div>

							<div className="grid grid-cols-3 gap-3">
								<div className="col-span-2">
									<p style={labelStyle}>Calle</p>
									<input type="text" name="calle" value={formData.calle} onChange={handleChange} placeholder="Nombre de calle" className="w-full h-12 px-4 outline-none" style={inputStyle} />
								</div>
								<div>
									<p style={labelStyle}>Núm</p>
									<input type="text" name="num" value={formData.num} onChange={handleChange} placeholder="Ej. 123" className="w-full h-12 px-4 outline-none" style={inputStyle} />
								</div>
							</div>

							<div>
								<p style={labelStyle}>Cruzamientos</p>
								<input type="text" name="cruzamientos" value={formData.cruzamientos} onChange={handleChange} placeholder="Ej. Entre calle 40 y 42" className="w-full h-12 px-4 outline-none" style={inputStyle} />
							</div>

							<div>
								<p style={labelStyle}>Referencias</p>
								<input type="text" name="referencias" value={formData.referencias} onChange={handleChange} placeholder="Ej. Casa blanca con portón negro" className="w-full h-12 px-4 outline-none" style={inputStyle} />
							</div>

							<div className="grid grid-cols-2 gap-3">
								<div>
									<p style={labelStyle}>Quien recibe</p>
									<input type="text" name="quienRecibe" value={formData.quienRecibe} onChange={handleChange} placeholder="Nombre completo" className="w-full h-12 px-4 outline-none" style={inputStyle} />
								</div>
								<div>
									<p style={labelStyle}>Teléfono de entrega</p>
									<input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} placeholder="10 dígitos" className="w-full h-12 px-4 outline-none" style={inputStyle} />
								</div>
							</div>

							<button
								onClick={handleSubmit}
								className="w-full py-3.5 mt-2 text-white font-semibold text-[15px] active:scale-[0.97] transition-transform"
								style={{ background: '#006675', borderRadius: 9999 }}
							>
								Confirmar dirección
							</button>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default ModalDirection;
