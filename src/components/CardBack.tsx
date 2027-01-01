import { useState } from 'react';

const CARD_BACK_URL = './assets/aistudio/Cosmic_Golden_Star_Emblem_81a225fc.png';

interface CardBackProps {
  rareGlow?: boolean;
  className?: string;
}

export function CardBack({ rareGlow = false, className = '' }: CardBackProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-[18px] border-[7px] ${
        rareGlow ? 'border-[#ffe57f]' : 'border-[#f5d35e]'
      } bg-[#182962] shadow-2xl select-none ${className}`}
    >
      {!imgError ? (
        <img
          src={CARD_BACK_URL}
          alt="Cosmic star card back"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgError(true)}
          className="block h-full w-full object-cover"
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 48%, #2946a8 0%, #182b6e 58%, #0f1c4c 100%)',
          }}
        >
          <span className="font-display text-sm font-bold tracking-[0.18em] text-[#f5d35e]">
            {rareGlow ? 'RARE HOLO' : 'CORE PACK'}
          </span>
        </div>
      )}

      {/* Subtle inner golden rim */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[11px] ${
          rareGlow
            ? 'shadow-[inset_0_0_24px_rgba(255,229,127,0.5)]'
            : 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]'
        }`}
      />

      {/* Subtle holographic sheen if rare anticipation back */}
      {rareGlow && (
        <div
          aria-hidden="true"
          className="holo-drift pointer-events-none absolute inset-0 opacity-50 mix-blend-color-dodge"
          style={{
            backgroundImage:
              'linear-gradient(125deg, transparent 20%, rgba(255,229,127,0.75) 38%, rgba(103,232,249,0.6) 50%, rgba(249,168,212,0.7) 62%, transparent 80%)',
          }}
        />
      )}
    </div>
  );
}
