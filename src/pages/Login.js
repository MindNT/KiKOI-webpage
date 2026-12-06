import React, { useEffect, useRef, useState } from 'react';
import { createCustomer, normalizePhone, searchCustomers } from '../utils/nebulaApi';
import { useCartStore } from '../cartStore';

const Login = ({ onSuccess, initialMode = 'search' }) => {
	const setCustomer = useCartStore(state => state.setCustomer);
	const setGuest = useCartStore(state => state.setGuest);

	const [query, setQuery] = useState('');
	const [mode, setMode] = useState(initialMode);
	const [results, setResults] = useState([]);
	const [form, setForm] = useState({ name: '', tel: '', username: '', email: '' });
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const autoSearched = useRef('');

	const signIn = (customer) => {
		setCustomer(customer);
		onSuccess();
	};

	const handleSearch = async () => {
		const q = query.trim();
		if (!q) {
			setError('Escribe tu teléfono o usuario para continuar.');
			return;
		}

		autoSearched.current = q;
		setLoading(true);
		setError('');
		try {
			const found = await searchCustomers(q);
			if (found.length === 1) {
				signIn(found[0]);
				return;
			}
			if (found.length > 1) {
				setResults(found);
				setMode('select');
				return;
			}

			const digits = normalizePhone(q);
			setForm({
				name: '',
				tel: digits.length >= 10 ? digits : '',
				username: digits.length >= 10 ? digits : q,
				email: '',
			});
			setMode('register');
		} catch (err) {
			setError(err.message || 'No pudimos buscar tu cuenta. Intenta de nuevo.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (mode !== 'search' || loading) return undefined;
		const digits = normalizePhone(query);
		if (digits.length < 10) {
			autoSearched.current = '';
			return undefined;
		}
		if (autoSearched.current === query.trim()) return undefined;

		const timer = setTimeout(() => {
			handleSearch();
		}, 450);

		return () => clearTimeout(timer);
	}, [query, mode, loading]);

	const handleRegister = async () => {
		const digits = normalizePhone(form.tel);
		if (!form.name.trim()) {
			setError('Escribe tu nombre para registrar tu cuenta.');
			return;
		}
		if (digits.length < 10) {
			setError('Ingresa un teléfono de 10 dígitos.');
			return;
		}

		setLoading(true);
		setError('');
		try {
			const created = await createCustomer({
				name: form.name.trim(),
				username: form.username.trim() || digits,
				tel: digits,
				email: form.email.trim() || null,
			});
			if (!created?.id) throw new Error('No pudimos crear tu cuenta.');
			signIn(created);
		} catch (err) {
			const message = String(err.message || '');
			setError(message.includes('registrado')
				? 'Ese usuario ya existe. Regresa e ingresa tu teléfono para entrar.'
				: (message || 'No pudimos crear tu cuenta. Intenta de nuevo.'));
		} finally {
			setLoading(false);
		}
	};

	const handleGuest = () => {
		setGuest();
		onSuccess();
	};

	const inputStyle = {
		background: '#F5F5F7',
		borderRadius: 14,
		fontFamily: 'Inter',
		fontSize: 15,
		color: '#1D1D1F',
	};

	const labelStyle = {
		fontFamily: 'Inter',
		fontSize: 12,
		fontWeight: 600,
		color: '#6E6E73',
		margin: '0 0 6px',
	};

	return (
		<div className="min-h-screen flex justify-center">
			<div className="w-full max-w-[480px] flex flex-col px-6 pt-10 pb-8">
				<style>{`
					@keyframes loginIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
					.login-in { animation: loginIn 320ms cubic-bezier(0.2, 0, 0, 1) both; }
				`}</style>

				<div className="login-in">
					<img
						src={`${process.env.PUBLIC_URL}/images/kikoi_logo.png`}
						alt="KiKOI Coffee"
						className="w-20 h-20 object-contain"
						style={{ marginBottom: 18 }}
						draggable={false}
					/>

					<p style={{ fontFamily: 'Inter', fontSize: 12, fontWeight: 600, color: '#006675', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 6px' }}>
						KiKOI Coffee
					</p>
					<h1 style={{ fontFamily: 'Inter', fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em', color: '#1D1D1F', lineHeight: 1.15, margin: '0 0 8px' }}>
						{mode === 'register' ? 'Crea tu cuenta' : 'Bienvenido de nuevo'}
					</h1>
					<p style={{ fontFamily: 'Inter', fontSize: 14, color: '#6E6E73', lineHeight: 1.4, margin: 0 }}>
						{mode === 'register'
							? 'Solo te pediremos tus datos una vez. Tu teléfono será tu usuario para entrar en próximos pedidos.'
							: 'Ingresa tu teléfono, usuario o nombre. Sin contraseñas: te reconocemos al instante.'}
					</p>
				</div>

				<div className="login-in flex-1 mt-8">
					{mode === 'search' && (
						<>
							<label htmlFor="login-query" style={labelStyle}>Teléfono o usuario</label>
							<input
								id="login-query"
								type="text"
								inputMode="search"
								autoComplete="username"
								value={query}
								onChange={(event) => { setQuery(event.target.value); setError(''); }}
								onKeyDown={(event) => { if (event.key === 'Enter') handleSearch(); }}
								placeholder="Ej. 5512345678"
								className="w-full h-[54px] px-4 outline-none"
								style={{
									...inputStyle,
									border: `2px solid ${error ? '#006675' : '#006675'}`,
								}}
								autoFocus
							/>
							<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', margin: '10px 0 0' }}>
								Al escribir tus 10 dígitos te reconocemos automáticamente.
							</p>
							<button
								onClick={handleSearch}
								disabled={loading || !query.trim()}
								className="w-full h-[54px] mt-6 text-white font-semibold text-[15px] active:scale-[0.97] transition-transform disabled:opacity-50"
								style={{ background: '#006675', borderRadius: 14, boxShadow: '0 8px 30px rgba(0, 102, 117, 0.25)' }}
							>
								{loading ? 'Buscando...' : 'Continuar'}
							</button>
						</>
					)}

					{mode === 'select' && (
						<>
							<div className="flex items-center justify-between mb-3">
								<h2 style={{ fontFamily: 'Inter', fontSize: 17, fontWeight: 600, color: '#1D1D1F', margin: 0 }}>
									Elige tu cuenta
								</h2>
								<button
									onClick={() => { setMode('search'); setResults([]); setError(''); }}
									style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 600, color: '#006675' }}
								>
									Cambiar
								</button>
							</div>
							<div className="flex flex-col gap-2">
								{results.map(customer => (
									<button
										key={customer.id}
										onClick={() => signIn(customer)}
										className="w-full p-4 flex items-center justify-between text-left active:scale-[0.97] transition-transform"
										style={{ background: '#F5F5F7', borderRadius: 20 }}
									>
										<span className="min-w-0">
											<span className="block" style={{ fontFamily: 'Inter', fontSize: 15, fontWeight: 600, color: '#1D1D1F' }}>
												{customer.name || 'Cliente KiKOI'}
											</span>
											<span className="block" style={{ fontFamily: 'Inter', fontSize: 12, color: '#6E6E73', marginTop: 2 }}>
												{customer.username || customer.tel}
											</span>
										</span>
										<span className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: '#006675' }}>
											<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
												<polyline points="9 18 15 12 9 6" />
											</svg>
										</span>
									</button>
								))}
							</div>
						</>
					)}

					{mode === 'register' && (
						<>
							<div className="flex flex-col gap-3">
								<div>
									<label htmlFor="reg-name" style={labelStyle}>Nombre</label>
									<input
										id="reg-name"
										value={form.name}
										onChange={(event) => setForm(prev => ({ ...prev, name: event.target.value }))}
										placeholder="Tu nombre"
										className="w-full h-12 px-4 outline-none"
										style={inputStyle}
										autoFocus
									/>
								</div>
								<div>
									<label htmlFor="reg-tel" style={labelStyle}>Teléfono</label>
									<input
										id="reg-tel"
										type="tel"
										inputMode="numeric"
										value={form.tel}
										onChange={(event) => {
											const tel = normalizePhone(event.target.value);
											setForm(prev => ({ ...prev, tel, username: prev.username === prev.tel ? tel : prev.username }));
										}}
										placeholder="10 dígitos"
										className="w-full h-12 px-4 outline-none"
										style={inputStyle}
									/>
								</div>
								<div>
									<label htmlFor="reg-user" style={labelStyle}>Usuario</label>
									<input
										id="reg-user"
										value={form.username}
										onChange={(event) => setForm(prev => ({ ...prev, username: event.target.value }))}
										placeholder="Tu teléfono"
										className="w-full h-12 px-4 outline-none"
										style={inputStyle}
									/>
									<p style={{ fontFamily: 'Inter', fontSize: 11, color: '#6E6E73', margin: '6px 0 0' }}>
										Predeterminado: tu teléfono. Con él te reconoceremos después.
									</p>
								</div>
								<div>
									<label htmlFor="reg-email" style={labelStyle}>Correo (opcional)</label>
									<input
										id="reg-email"
										type="email"
										value={form.email}
										onChange={(event) => setForm(prev => ({ ...prev, email: event.target.value }))}
										placeholder="correo@ejemplo.com"
										className="w-full h-12 px-4 outline-none"
										style={inputStyle}
									/>
								</div>
							</div>
							<button
								onClick={handleRegister}
								disabled={loading}
								className="w-full h-[54px] mt-6 text-white font-semibold text-[15px] active:scale-[0.97] transition-transform disabled:opacity-50"
								style={{ background: '#006675', borderRadius: 14, boxShadow: '0 8px 30px rgba(0, 102, 117, 0.25)' }}
							>
								{loading ? 'Creando cuenta...' : 'Crear cuenta y continuar'}
							</button>
							<button
								onClick={() => { setMode('search'); setError(''); }}
								style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 600, color: '#006675', margin: '14px auto 0', display: 'block' }}
							>
								Ya tengo cuenta
							</button>
						</>
					)}

					{error && (
						<div className="mt-5 p-4 flex items-start gap-2" style={{ background: '#F5F5F7', borderRadius: 16 }}>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#006675" strokeWidth="2.5" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 1 }}>
								<path d="M12 8v5" />
								<circle cx="12" cy="17" r="1" fill="#006675" stroke="none" />
							</svg>
							<p style={{ fontFamily: 'Inter', fontSize: 12, color: '#1D1D1F', margin: 0, lineHeight: 1.4 }}>{error}</p>
						</div>
					)}
				</div>

				<div className="login-in pt-6">
					<button
						onClick={handleGuest}
						className="w-full py-3 font-semibold text-[13px] active:scale-[0.97] transition-transform"
						style={{ background: '#F5F5F7', color: '#006675', borderRadius: 14 }}
					>
						Continuar como invitado
					</button>
					<p style={{ fontFamily: 'Inter', fontSize: 11, color: '#6E6E73', textAlign: 'center', margin: '10px 0 0' }}>
						Podrás seguir explorando el menú sin registrar tus datos.
					</p>
				</div>
			</div>
		</div>
	);
};

export default Login;
