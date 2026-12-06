import React, { useState, useEffect } from 'react';
import { useCartStore } from '../../cartStore';
import { toast } from 'sonner';
import { useOverlayRegistration } from '../../utils/useOverlayRegistration';

const formatGoogleDriveUrl = (url) => {
  if (!url) return '';
  let fileId = '';
  const fileIdMatch = url.match(/\/d\/(.*?)(\/|$|\?)/);
  if (fileIdMatch) fileId = fileIdMatch[1];
  const ucMatch = url.match(/id=(.*?)($|&)/);
  if (ucMatch) fileId = ucMatch[1];
  if (!fileId) return url;
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
};

const dummyVariants = {
  'Tipo de leche': { 'Entera': 0, 'Deslactosada': 5, 'Coco': 10 },
  'Dulzor': { 'Normal': 0, 'Sin azúcar': 0 },
};

const ProductDetailModal = ({ isOpen, onClose, item, variants, variantsIds, requiredVariants, defaultSelections }) => {
  useOverlayRegistration(isOpen);
  const [closing, setClosing] = useState(false);
  const [selections, setSelections] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setClosing(false);
      setSelections(defaultSelections || []);
    }
  }, [isOpen, item, defaultSelections]);

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => onClose(), 280);
  };

  if (!isOpen || !item) return null;

  const handleSelect = (category, option, price, optionId) => {
    setSelections(prev => {
      const idx = prev.findIndex(s => s.category === category);
      const selection = { category, option, price, optionId };
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = selection;
        return updated;
      }
      return [...prev, selection];
    });
  };

  const extraTotal = selections.reduce((s, v) => s + (v.price || 0), 0);
  const total = Number(item.price) + extraTotal;
  const variantSource = variants || dummyVariants;

  const handleAdd = () => {
    useCartStore.getState().addToCart({ ...item, qty: 1, variants: selections });
    toast(
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontWeight: 700, fontSize: 14 }}>Agregado</span>
        <span style={{ fontWeight: 400, fontSize: 13, opacity: 0.9 }}>{item.name}</span>
      </div>,
      { position: 'top-left', duration: 2000, style: { background: '#006675', color: '#FFFFFF', borderRadius: 12 } }
    );
    handleClose();
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
      className="fixed inset-0 z-[10000] flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.35)', opacity: closing ? 0 : 1, transition: 'opacity 280ms ease' }}
    >
      <style>{`
        @keyframes pdSheetUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes pdSheetDown { from { transform: translateY(0); } to { transform: translateY(100%); } }
        .pd-sheet { animation: pdSheetUp 320ms cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .pd-sheet-out { animation: pdSheetDown 280ms cubic-bezier(0.4, 0, 1, 1) forwards; }
      `}</style>

      <div
        className={closing ? 'pd-sheet-out w-full max-w-[480px] flex flex-col' : 'pd-sheet w-full max-w-[480px] flex flex-col'}
        style={{
          background: '#FFFFFF',
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          height: '95vh',
          boxShadow: '0 -12px 40px rgba(0,0,0,0.12)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 flex-shrink-0">
          <h1 style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, sans-serif', fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em', color: '#1D1D1F', margin: 0 }}>
            {item.name}
          </h1>
          <button
            onClick={handleClose}
            className="px-4 py-2 text-white font-semibold text-[13px] active:scale-95 transition-transform"
            style={{ background: '#006675', borderRadius: 9999 }}
          >
            Regresar
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="px-5 py-2 mb-2">
            <div className="flex justify-center mb-2">
              <div
                className="flex items-center justify-center"
                style={{ width: 208, height: 208, borderRadius: 24, background: '#F5F5F7' }}
              >
                <img
                  src={formatGoogleDriveUrl(item.img)}
                  alt={item.name}
                  className="object-contain"
                  style={{ width: '78%', height: '78%', filter: 'drop-shadow(0px 8px 12px rgba(0,0,0,0.12))' }}
                />
              </div>
            </div>
            {item.description && (
              <p style={{ fontFamily: 'Inter, sans-serif', fontWeight: 400, fontSize: 14, color: '#6E6E73', lineHeight: 1.4, margin: '0 0 8px' }}>
                {item.description}
              </p>
            )}
            <div className="flex items-center justify-between">
              <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, color: '#006675', fontVariantNumeric: 'tabular-nums' }}>
                ${item.price}
              </span>
            </div>
          </div>

          {/* Variants */}
          <div className="px-5 py-2">
            {Object.entries(variantSource).map(([category, options]) => {
              const selected = selections.find(s => s.category === category)?.option;
              return (
                <div key={category} className="mb-4 last:mb-0">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 13, color: '#1D1D1F', margin: 0, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {category}
                    </h3>
                    {requiredVariants?.includes(category) && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-1"
                        style={{
                          fontSize: 9,
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          color: '#FFFFFF',
                          background: '#006675',
                          borderRadius: 9999,
                        }}
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round">
                          <path d="M12 8v5" />
                          <circle cx="12" cy="17" r="1" fill="#FFFFFF" stroke="none" />
                        </svg>
                        Requerido
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(options).map(([option, price]) => {
                      const active = selected === option;
                      return (
                        <button
                          key={option}
                          onClick={() => handleSelect(category, option, price, variantsIds?.[category]?.[option])}
                          className="transition-all duration-200 active:scale-95"
                          style={{
                            padding: '8px 14px',
                            borderRadius: 9999,
                            fontSize: 13,
                            fontFamily: 'Inter',
                            fontWeight: active ? 600 : 400,
                            border: 'none',
                            background: active ? '#006675' : '#F5F5F7',
                            color: active ? '#FFFFFF' : '#006675',
                          }}
                        >
                          {option} {price > 0 && <span style={{ fontSize: 11, opacity: 0.8 }}>+${price}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer add */}
        <div className="px-4 pt-4 pb-8 flex-shrink-0">
          <button
            onClick={handleAdd}
            className="w-full h-12 text-white font-semibold text-[16px] active:scale-[0.97] transition-transform"
            style={{ background: '#006675', borderRadius: 9999 }}
          >
            Agregar • ${total.toFixed(2)}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;
