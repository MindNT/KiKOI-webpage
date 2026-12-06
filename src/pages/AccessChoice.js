import React from 'react';
import { useCartStore } from '../cartStore';

const AccessChoice = ({ onClient, onGuest, onRegister }) => {
	const setGuest = useCartStore(state => state.setGuest);

	const handleGuest = () => {
		setGuest();
		onGuest();
	};

	return (
		<div className="min-h-screen flex justify-center">
			<div className="w-full max-w-[480px] flex flex-col px-6 pt-12 pb-8">
				<style>{`
					@keyframes choiceIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
					.choice-in { animation: choiceIn 340ms cubic-bezier(0.2, 0, 0, 1) both; }
				`}</style>

				<div className="choice-in">
					<p style={{ fontFamily: 'Inter', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#006675', margin: '0 0 6px' }}>
						KiKOI Coffee
					</p>
					<h1 style={{ fontFamily: 'Inter', fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.15, color: '#1D1D1F', margin: '0 0 8px' }}>
						¿Cómo quieres continuar?
					</h1>
					<p style={{ fontFamily: 'Inter', fontSize: 14, color: '#6E6E73', lineHeight: 1.4, margin: 0 }}>
						Registrarte es gratis y te permite acumular beneficios. También puedes pedir como invitado.
					</p>
				</div>

				<div className="choice-in flex-1 flex flex-col justify-center gap-4 mt-6">
					<button
						onClick={onClient}
						className="w-full p-5 text-left active:scale-[0.97] transition-transform"
						style={{ background: '#006675', borderRadius: 24, boxShadow: '0 8px 30px rgba(0, 102, 117,0.25)' }}
					>
						<span className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.22)' }}>
							<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
								<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
								<circle cx="12" cy="7" r="4" />
							</svg>
						</span>
						<span className="block" style={{ fontFamily: 'Inter', fontSize: 20, fontWeight: 700, color: '#FFFFFF', margin: '14px 0 4px' }}>
							Soy cliente
						</span>
						<span className="block" style={{ fontFamily: 'Inter', fontSize: 13, lineHeight: 1.4, color: 'rgba(255,255,255,0.9)' }}>
							Entra con tu teléfono o usuario. Si es tu primera vez, te registramos en un paso.
						</span>
						<span className="inline-flex items-center gap-1 mt-4" style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>
							Continuar
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
								<polyline points="9 18 15 12 9 6" />
							</svg>
						</span>
					</button>

					<button
						onClick={handleGuest}
						className="w-full p-5 text-left active:scale-[0.97] transition-transform"
						style={{ background: '#F5F5F7', borderRadius: 24 }}
					>
						<span className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: '#F5F5F7' }}>
							<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#006675" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
								<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
								<path d="M9 22V12h6v10" />
							</svg>
						</span>
						<span className="block" style={{ fontFamily: 'Inter', fontSize: 20, fontWeight: 700, color: '#1D1D1F', margin: '14px 0 4px' }}>
							Continuar como invitado
						</span>
						<span className="block" style={{ fontFamily: 'Inter', fontSize: 13, lineHeight: 1.4, color: '#6E6E73' }}>
							Pide sin registrarte. Recibirás el código de tu orden para mostrar en barra.
						</span>
						<span className="inline-flex items-center gap-1 mt-4" style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 700, color: '#006675' }}>
							Entrar al menú
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#006675" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
								<polyline points="9 18 15 12 9 6" />
							</svg>
						</span>
					</button>
				</div>

				<div className="choice-in text-center" style={{ marginTop: 20 }}>
					<button
						onClick={onRegister}
						className="w-full py-3 font-semibold text-[13px] active:scale-[0.97] transition-transform"
						style={{ background: '#F5F5F7', color: '#006675', borderRadius: 9999 }}
					>
						Registrarme gratis
					</button>
					<p style={{ fontFamily: 'Inter', fontSize: 11, color: '#6E6E73', margin: '10px 0 0' }}>
						Guarda tus datos, acumula beneficios y desbloquea tu membresía.
					</p>
				</div>
			</div>
		</div>
	);
};

export default AccessChoice;
