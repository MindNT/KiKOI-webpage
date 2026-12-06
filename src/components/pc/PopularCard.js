import React from 'react';

const PopularCard = ({ name, description, price, img, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="w-full flex items-stretch overflow-hidden relative cursor-pointer active:scale-[0.99] transition-transform"
      style={{
        borderRadius: 20,
        minHeight: 112,
      }}
    >
      <style>{`
        @keyframes kikoiShine {
          0% { transform: translateX(-120%) skewX(-20deg); }
          100% { transform: translateX(220%) skewX(-20deg); }
        }
        .kikoi-shine { animation: kikoiShine 3.2s ease-in-out infinite; }
      `}</style>
      <div className="flex-1 flex flex-col justify-center min-w-0 px-5 py-3">
        <h3
          style={{
            fontFamily: 'Inter, sans-serif',
            fontWeight: 700,
            fontSize: 17,
            lineHeight: 1.25,
            color: '#1D1D1F',
            margin: 0,
            letterSpacing: '-0.01em',
          }}
        >
          {name}
        </h3>
        {description && (
          <p
            className="line-clamp-2"
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 400,
              fontSize: 12.5,
              lineHeight: 1.4,
              color: '#6E6E73',
              margin: '4px 0 0',
            }}
          >
            {description}
          </p>
        )}
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: 18,
              color: '#006675',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            ${price}
          </span>
        </div>
      </div>
      <div
        className="relative flex items-center justify-center flex-shrink-0 overflow-hidden"
        style={{
          width: 120,
          background: '#F5F5F7',
          borderRadius: 20,
          margin: '8px 8px 8px 0',
        }}
      >
        <div
          className="kikoi-shine pointer-events-none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '45%',
            height: '100%',
            background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 50%, rgba(255,255,255,0) 100%)',
            zIndex: 2,
          }}
        />
        <img
          src={img}
          alt={name}
          className="object-contain"
          style={{ width: '78%', height: '78%', filter: 'drop-shadow(0px 6px 10px rgba(0,0,0,0.2))', zIndex: 1 }}
        />
      </div>
    </div>
  );
};

export default PopularCard;
