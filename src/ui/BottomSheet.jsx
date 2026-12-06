import React from 'react';
import { useOverlayRegistration } from '../utils/useOverlayRegistration';

/**
 * KiKOI BottomSheet primitive (iOS-style).
 * isOpen controls visibility; onClose on backdrop click.
 */
const BottomSheet = ({ isOpen, onClose, children, title, className = '' }) => {
  useOverlayRegistration(isOpen);
  if (!isOpen) return null;
  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
      className="fixed inset-0 z-[10000] flex items-end justify-center bg-black/40 backdrop-blur-sm"
    >
      <style>{`
        @keyframes kikoiSheetUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .kikoi-sheet { animation: kikoiSheetUp 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>
      <div
        className={`kikoi-sheet w-full sm:max-w-[480px] bg-white rounded-t-sheet sm:rounded-sheet sm:mb-auto sm:mt-auto flex flex-col max-h-[90vh] shadow-card ${className}`}
      >
        {title && (
          <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-kikoi-surface flex-shrink-0">
            <h2 className="text-h2 text-kikoi-carbon">{title}</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-kikoi-surface text-kikoi-gray hover:bg-kikoi-gray/10 transition-colors"
              aria-label="Cerrar"
            >
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  );
};

export default BottomSheet;
