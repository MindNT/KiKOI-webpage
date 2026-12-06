import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useCartStore } from '../../cartStore';
import { useOrderTimer } from '../../utils/useOrderTimer';
import CloseSession from './CloseSession';

const icons = {
  history: (color) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 6h12M8 12h12M8 18h12" />
      <circle cx="4" cy="6" r="1" fill={color} stroke="none" />
      <circle cx="4" cy="12" r="1" fill={color} stroke="none" />
      <circle cx="4" cy="18" r="1" fill={color} stroke="none" />
    </svg>
  ),
  star: (color) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  home: (color) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  ),
  drinks: (color) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z" />
      <line x1="6" y1="2" x2="6" y2="4" />
      <line x1="10" y1="2" x2="10" y2="4" />
      <line x1="14" y1="2" x2="14" y2="4" />
    </svg>
  ),
  food: (color) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
    </svg>
  ),
  ticket: (color) => {
    const isActive = color === '#FFFFFF';
    const glow = isActive ? 'rgba(255,255,255,0.95)' : 'rgba(0,102,117,0.85)';
    const detail = isActive ? '#006675' : '#FFFFFF';
    return (
      <svg
        className="kikoi-ticket-pulse"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={color}
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ '--kikoi-glow': glow }}
      >
        <path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4V6z" />
        <path d="M13 5v2M13 11v2M13 17v2" stroke={detail} strokeWidth="1.8" strokeDasharray="2 2" />
      </svg>
    );
  },
};

const Footer = ({ active: activeProp, setActive: setActiveProp, onShowEstelares }) => {
  const [location, setLocation] = useLocation();
  const cartOpen = useCartStore(state => state.cartOpen);
  const setCartOpen = useCartStore(state => state.setCartOpen);
  const cartCount = useCartStore(state => state.cart.length);
  const showSuccess = useCartStore(state => state.showSuccess);
  const [showCloseSession, setShowCloseSession] = useState(false);
  const active = activeProp || 'home';
  const setActive = setActiveProp || (() => {});
  const order = useOrderTimer();
  const openHistory = useCartStore(state => state.openHistory);

  // Carrito con artículos sin levantar. El pedido ya levantado vive en la barra del footer.
  const hasPendingOrder = cartCount > 0 && !showSuccess;
  // Pedido levantado que aún no está listo: se muestra flotante, junto al carrito.
  const showOrderFloat = !order.hidden && (order.stage === 'pending' || order.stage === 'preparing');

  if (cartOpen) return null;

  const items = [
    { key: 'home', label: 'Inicio', icon: 'home', action: () => { setActive('home'); setLocation('/menu'); } },
    { key: 'drinks', label: 'Bebidas', icon: 'drinks', action: () => { setActive('drinks'); setLocation('/bebidas'); } },
    { key: 'food', label: 'Alimentos', icon: 'food', action: () => { setActive('food'); setLocation('/alimentos'); } },
    { key: 'specials', label: 'Especiales', icon: 'star', action: () => { setActive('specials'); if (onShowEstelares) onShowEstelares(true); else setLocation('/menu'); } },
  ];

  return (
    <>
      <style>{`
        @keyframes kikoiTicketPulse {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 4px var(--kikoi-glow)); }
          50% { transform: scale(1.16); filter: drop-shadow(0 0 10px var(--kikoi-glow)); }
        }
        .kikoi-ticket-pulse { animation: kikoiTicketPulse 1.8s ease-in-out infinite; }
        @keyframes kikoiPendingIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .kikoi-pending { animation: kikoiPendingIn 320ms cubic-bezier(0.2, 0, 0, 1) both; }
        @keyframes orderPillGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(0, 102, 117, 0.30); }
          50% { box-shadow: 0 0 16px 4px rgba(0, 102, 117, 0.40); }
        }
        .order-pill-glow { animation: orderPillGlow 2.2s ease-in-out infinite; }
        @keyframes orderSpin { to { transform: rotate(360deg); } }
      `}</style>

      {(hasPendingOrder || showOrderFloat) && (
        <div
          className="fixed left-0 right-0 flex justify-end items-center px-6 pointer-events-none"
          style={{ bottom: 82, zIndex: 1000, maxWidth: 480, margin: '0 auto', gap: 8 }}
        >
          {showOrderFloat && (
            <button
              type="button"
              onClick={order.open}
              aria-label={order.stage === 'preparing' ? 'Ver ticket del pedido en preparación' : 'Pedido pendiente de confirmar'}
              className={`pointer-events-auto flex items-center justify-center gap-2.5 active:scale-95 transition-transform ${order.stage === 'preparing' ? 'order-pill-glow' : ''}`}
              style={{
                height: 50,
                minWidth: 50,
                padding: order.stage === 'preparing' ? '0 16px 0 12px' : 0,
                background: '#006675',
                borderRadius: 18,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(0, 102, 117, 0.35)',
              }}
            >
              {order.stage === 'pending' ? (
                <span
                  style={{
                    display: 'block',
                    width: 22,
                    height: 22,
                    borderRadius: 9999,
                    border: '2.5px solid rgba(255, 255, 255, 0.35)',
                    borderTopColor: '#FFFFFF',
                    animation: 'orderSpin 0.9s linear infinite',
                  }}
                />
              ) : (
                <>
                  <span
                    className="flex items-center justify-center flex-shrink-0 rounded-full"
                    style={{ width: 34, height: 34, background: 'rgba(255,255,255,0.22)' }}
                  >
                    <span style={{ display: 'flex', animation: 'orderSpin 2.4s linear infinite' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 14a9 6 0 0 1 18 0v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2z" />
                        <path d="M8 10.5l1.5 2M12 9.5v3M16 10.5l-1.5 2" />
                      </svg>
                    </span>
                  </span>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, fontWeight: 800, color: '#FFFFFF', fontVariantNumeric: 'tabular-nums' }}>
                    {order.label}
                  </span>
                </>
              )}
            </button>
          )}
          {hasPendingOrder && (
          <button
            onClick={() => setCartOpen(true)}
            className="kikoi-pending pointer-events-auto flex items-center gap-3 px-3 py-2 active:scale-95 transition-transform"
            style={{
              background: '#006675',
              borderRadius: 18,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(0, 102, 117,0.35)',
            }}
          >
            <span
              className="flex items-center justify-center flex-shrink-0 rounded-full"
              style={{ width: 38, height: 38, background: 'rgba(255,255,255,0.22)' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 8H6" />
                <path d="M9 20h.01M18 20h.01" />
              </svg>
            </span>
            <span className="flex flex-col items-start" style={{ lineHeight: 1.2 }}>
              <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 12, color: '#FFFFFF' }}>
                Tu carrito
              </span>
              <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: 10, color: 'rgba(255,255,255,0.85)', marginTop: 2 }}>
                Sin levantar
              </span>
            </span>
          </button>
          )}
        </div>
      )}

      <div
        style={{
          position: 'fixed',
          bottom: 12,
          left: 16,
          right: 16,
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          pointerEvents: 'none',
          maxWidth: 480,
          margin: '0 auto',
        }}
      >
        <div
          className="flex items-center gap-2 px-2 py-2 pointer-events-auto"
          style={{
            background: '#FFFFFF',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderRadius: 9999,
            boxShadow: '0 8px 30px rgba(0,0,0,0.10)',
            flex: 1,
            minWidth: 0,
          }}
        >
          {items.map(item => {
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                onClick={item.action}
                className="flex items-center justify-center gap-2 active:scale-95"
                style={{
                  flex: isActive ? '1 1 auto' : '0 0 auto',
                  height: 44,
                  padding: isActive ? '0 12px' : '0 10px',
                  borderRadius: 9999,
                  background: isActive ? '#006675' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#6E6E73',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'flex 320ms cubic-bezier(0.2, 0, 0, 1), padding 320ms cubic-bezier(0.2, 0, 0, 1), background 240ms ease, color 240ms ease',
                }}
              >
                {icons[item.icon](
                  item.key === 'membership'
                    ? (isActive ? '#FFFFFF' : '#006675')
                    : item.key === 'specials'
                      ? '#006675'
                      : (isActive ? '#FFFFFF' : '#6E6E73')
                )}
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 600,
                    fontSize: 13,
                    color: '#FFFFFF',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    maxWidth: isActive ? 80 : 0,
                    opacity: isActive ? 1 : 0,
                    transition: 'max-width 320ms cubic-bezier(0.2, 0, 0, 1), opacity 200ms ease',
                  }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={openHistory}
            className="flex items-center justify-center active:scale-95"
            aria-label="Historial de pedidos"
            style={{
              flex: '0 0 auto',
              height: 44,
              padding: '0 10px',
              borderRadius: 9999,
              background: 'transparent',
              color: '#6E6E73',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            {icons.history('#6E6E73')}
          </button>
        </div>
      </div>

      <CloseSession
        isOpen={showCloseSession}
        onClose={() => setShowCloseSession(false)}
      />
    </>
  );
};

export default Footer;
