import React, { useState, useEffect, useRef } from 'react';

const defaultImages = [
  `${process.env.PUBLIC_URL}/images/gallery1.jpg`,
  `${process.env.PUBLIC_URL}/images/gallery2.jpg`,
  `${process.env.PUBLIC_URL}/images/gallery3.jpg`,
  `${process.env.PUBLIC_URL}/images/gallery4.jpeg`,
  `${process.env.PUBLIC_URL}/images/gallery5.jpg`,
];

const Posters = ({ images = defaultImages, interval = 3500 }) => {
  const [index, setIndex] = useState(0);
  const count = images.length;
  const timerRef = useRef(null);

  useEffect(() => {
    if (count <= 1) return;
    timerRef.current = setInterval(() => {
      setIndex(i => (i + 1) % count);
    }, interval);
    return () => clearInterval(timerRef.current);
  }, [count, interval]);

  if (count === 0) return null;

  return (
    <div className="px-4 pt-0 pb-2 flex-shrink-0">
      <div
        className="relative w-full overflow-hidden"
        style={{ borderRadius: 20, aspectRatio: '16 / 9', background: '#F5F5F7' }}
      >
        <div
          className="flex h-full transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {images.map((src, i) => (
            <div key={i} className="min-w-full h-full flex-shrink-0">
              <img
                src={src}
                alt={`Poster ${i + 1}`}
                className="w-full h-full object-cover"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Dots */}
        {count > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className="w-1.5 h-1.5 rounded-full transition-all"
                style={{
                  background: i === index ? '#FFFFFF' : 'rgba(255,255,255,0.5)',
                  transform: i === index ? 'scale(1.3)' : 'scale(1)',
                }}
                aria-label={`Poster ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Posters;
