import React from 'react';
import DoodleBackground from './DoodleBackground';

const Welcome = () => (
  <div
    className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
    style={{ backgroundColor: '#006675' }}
  >
    <style>{`
      @keyframes kikoiLogoIn {
        0% { opacity: 0; transform: scale(0.7) translateY(16px); }
        60% { opacity: 1; transform: scale(1.05) translateY(0); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes kikoiFadeUp {
        from { opacity: 0; transform: translateY(18px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes kikoiPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.03); }
      }
      .kikoi-logo-in { animation: kikoiLogoIn 900ms cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
      .kikoi-fadeup { animation: kikoiFadeUp 700ms cubic-bezier(0.2, 0, 0, 1) 500ms forwards; opacity: 0; }
      .kikoi-pulse { animation: kikoiPulse 2.6s ease-in-out infinite; }
    `}</style>

    <DoodleBackground color="rgba(255,255,255,0.10)" />

    {/* Contenido centrado */}
    <div className="relative z-10 isolate flex flex-col items-center justify-center gap-10 px-6 w-full max-w-[420px]">
      <div className="kikoi-logo-in">
        <img
          src={`${process.env.PUBLIC_URL}/images/kikoi_logo.png`}
          alt="KiKOI Coffee"
          className="kikoi-pulse w-44 h-44 sm:w-52 sm:h-52 object-contain"
          draggable={false}
        />
      </div>

      <div className="kikoi-fadeup flex flex-col items-center gap-1 text-center">
        <span style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, sans-serif', fontWeight: 700, fontSize: 24, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
          KiKOI Coffee
        </span>
        <span style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif', fontWeight: 400, fontSize: 14, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.01em' }}>
          Ordena más rápido tu café favorito
        </span>
      </div>
    </div>

    {/* by MindNT */}
    <a
      href="https://www.mindnt.com.mx"
      target="_blank"
      rel="noopener noreferrer"
      className="kikoi-fadeup relative z-10"
      style={{
        position: 'absolute',
        bottom: 32,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '6px 14px',
        background: 'rgba(255,255,255,0.18)',
        borderRadius: 25,
        border: '1px solid rgba(255,255,255,0.30)',
        textDecoration: 'none',
        transition: 'opacity 0.2s, transform 0.2s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.75'; e.currentTarget.style.transform = 'scale(0.97)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'scale(1)'; }}
    >
      <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 400, fontSize: 10, color: 'rgba(255,255,255,0.85)' }}>by</span>
      <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 10, color: '#FFFFFF', letterSpacing: '0.04em' }}>MindNT</span>
    </a>
  </div>
);

export default Welcome;
