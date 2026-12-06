import { useEffect, useId } from 'react';
import { useCartStore } from '../cartStore';

/**
 * Registra un modal/overlay mientras esté abierto para que los elementos
 * flotantes globales (timer/historial) se oculten automáticamente.
 */
export const useOverlayRegistration = (isOpen) => {
	const overlayId = useId();
	const registerOverlay = useCartStore(state => state.registerOverlay);
	const unregisterOverlay = useCartStore(state => state.unregisterOverlay);

	useEffect(() => {
		if (!isOpen) return undefined;

		registerOverlay(overlayId);
		return () => unregisterOverlay(overlayId);
	}, [isOpen, overlayId, registerOverlay, unregisterOverlay]);
};
