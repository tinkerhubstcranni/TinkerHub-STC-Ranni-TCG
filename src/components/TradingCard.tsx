import { useState } from 'react';
import type { CardDefinition } from '../data/cards';

interface TradingCardProps {
  card: CardDefinition;
  className?: string;
  tiltIntensity?: number;
  isActive?: boolean;
  onClick?: (rect: DOMRect) => void;
  ariaLabel?: string;
  showRareHalo?: boolean;
}

export function TradingCard({
  card,
  className = '',
  tiltIntensity = 14,
  isActive = true,
  onClick,
  ariaLabel,
  showRareHalo = true,
}: TradingCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  const [imgError, setImgError] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    setTilt({
      rx: (0.5 - py) * tiltIntensity,
      ry: (px - 0.5) * tiltIntensity * 1.15,
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onClick) return;
    onClick(e.currentTarget.getBoundingClientRect());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick(e.currentTarget.getBoundingClientRect());
    }
  };

  const transformStyle = `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${
    tilt.hovering && isActive ? 1.028 : 1
  })`;

  return (
    <div
      className={`perspective-stage relative select-none ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick ? handleClick : undefined}
      onKeyDown={onClick ? handleKeyDown : undefined}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={
        ariaLabel || `${card.name}, ${card.role}, HP ${card.hp}${card.isRareHolo ? ', Rare Holographic card' : ''}`
      }
    >
      {/* Special ambient spinning golden & prismatic aura behind Card 6 */}
      {card.isRareHolo && showRareHalo && (
        <>
          <div
            aria-hidden="true"
            className="rare-halo-pulse pointer-events-none absolute -inset-7 z-0 rounded-[36px] blur-2xl"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(255, 224, 102, 0.55) 0%, rgba(245, 197, 66, 0.28) 42%, rgba(103, 232, 249, 0.16) 66%, transparent 80%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-10 z-0 overflow-hidden rounded-full opacity-45 blur-xl"
          >
            <div
              className="rare-aura-spin h-full w-full"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(255,229,127,0.7) 45deg, transparent 90deg, rgba(103,232,249,0.5) 135deg, transparent 180deg, rgba(249,168,212,0.55) 225deg, transparent 270deg, rgba(255,229,127,0.65) 315deg, transparent 360deg)',
              }}
            />
          </div>
        </>
      )}

      {/* Card physical body */}
      <div
        className={`preserve-3d relative z-10 aspect-[2245/3179] w-full overflow-hidden rounded-[18px] ${
          card.isRareHolo
            ? 'shadow-[0_24px_60px_rgba(0,0,0,0.75),0_0_28px_rgba(245,197,66,0.58),0_0_0_2px_rgba(255,235,140,0.85)]'
            : 'shadow-[0_24px_54px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.12)]'
        } ${onClick ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c542]' : ''}`}
        style={{
          transform: transformStyle,
          transition: tilt.hovering
            ? 'transform 95ms cubic-bezier(0.2, 0.8, 0.2, 1)'
            : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* High-res Card Artwork */}
        {!imgError ? (
          <img
            src={card.imageUrl}
            alt={`${card.role} card — ${card.name} (HP ${card.hp})`}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImgError(true)}
            className="block h-full w-full object-cover"
          />
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#1e1b4b]"
            style={{
              background: `linear-gradient(155deg, ${card.accentColor}, #fef08a)`,
            }}
          >
            <span className="font-mono text-xs font-bold tracking-widest opacity-80">
              {card.roleCode} · HP {card.hp}
            </span>
            <h3 className="mt-3 font-display text-2xl font-extrabold">{card.name}</h3>
            <p className="mt-1 text-sm font-medium opacity-85">{card.role}</p>
          </div>
        )}

        {/* Standard glossy specular glare */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: tilt.hovering ? (card.isRareHolo ? 0.45 : 0.34) : 0.08,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.22) 26%, transparent 58%)`,
            mixBlendMode: 'overlay',
          }}
        />

        {/* Subtle diagonal glass sheen for standard cards */}
        {!card.isRareHolo && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.hovering ? 0.24 : 0,
              backgroundImage:
                'linear-gradient(115deg, transparent 22%, rgba(255,255,255,0.65) 48%, rgba(255,255,255,0.12) 55%, transparent 78%)',
              backgroundSize: '220% 220%',
              backgroundPosition: `${tilt.gx}% ${tilt.gy}%`,
              mixBlendMode: 'soft-light',
            }}
          />
        )}

        {/* ===== RARE HOLOGRAPHIC FOIL SHADER LAYERS (Card 6 only) ===== */}
        {card.isRareHolo && (
          <>
            {/* Layer 1: Prismatic rainbow diffraction bands */}
            <div
              aria-hidden="true"
              className="holo-drift pointer-events-none absolute inset-0 mix-blend-color-dodge transition-opacity duration-200"
              style={{
                opacity: tilt.hovering ? 0.62 : 0.38,
                backgroundImage:
                  'linear-gradient(128deg, transparent 8%, rgba(255,95,180,0.58) 22%, rgba(255,230,110,0.72) 35%, rgba(80,255,196,0.58) 49%, rgba(85,190,255,0.68) 63%, rgba(196,120,255,0.62) 76%, transparent 90%)',
                backgroundPosition: tilt.hovering ? `${tilt.gx}% ${tilt.gy}%` : undefined,
              }}
            />

            {/* Layer 2: Fine diagonal holographic foil grating lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-overlay transition-opacity duration-200"
              style={{
                opacity: tilt.hovering ? 0.42 : 0.24,
                backgroundImage:
                  'repeating-linear-gradient(132deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 6px), repeating-linear-gradient(42deg, rgba(255,220,120,0.16) 0px, rgba(255,220,120,0.16) 1px, transparent 1px, transparent 9px)',
              }}
            />

            {/* Layer 3: Starlight holographic micro-glitter dots */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-200"
              style={{
                opacity: tilt.hovering ? 0.72 : 0.44,
                backgroundImage: `
                  radial-gradient(circle at 18% 22%, rgba(255,255,255,0.95) 0 1.3px, transparent 2.5px),
                  radial-gradient(circle at 76% 16%, rgba(255,238,140,0.95) 0 1.5px, transparent 2.8px),
                  radial-gradient(circle at 86% 42%, rgba(125,240,255,0.95) 0 1.4px, transparent 2.6px),
                  radial-gradient(circle at 12% 62%, rgba(255,180,225,0.95) 0 1.6px, transparent 3px),
                  radial-gradient(circle at 64% 72%, rgba(255,255,255,0.92) 0 1.3px, transparent 2.4px),
                  radial-gradient(circle at 31% 84%, rgba(255,235,120,0.95) 0 1.5px, transparent 2.8px),
                  radial-gradient(circle at 88% 82%, rgba(255,255,255,0.95) 0 1.3px, transparent 2.5px),
                  radial-gradient(circle at 46% 14%, rgba(167,243,208,0.95) 0 1.4px, transparent 2.6px),
                  radial-gradient(circle at 24% 48%, rgba(255,245,180,0.9) 0 1.2px, transparent 2.2px),
                  radial-gradient(circle at 58% 52%, rgba(240,180,255,0.9) 0 1.3px, transparent 2.4px)
                `,
                transform: tilt.hovering
                  ? `translate(${(tilt.gx - 50) * 0.08}px, ${(tilt.gy - 50) * 0.08}px)`
                  : 'none',
              }}
            />

            {/* Layer 4: Radiant moving glass sheen sweep */}
            <div
              aria-hidden="true"
              className="foil-sweep-anim pointer-events-none absolute inset-y-0 left-0 w-28"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,252,220,0.68) 48%, rgba(125,238,255,0.42) 60%, transparent 100%)',
                mixBlendMode: 'overlay',
              }}
            />

            {/* Layer 5: Inner golden luminous rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[18px]"
              style={{
                boxShadow:
                  'inset 0 0 0 2px rgba(255, 232, 130, 0.72), inset 0 0 28px rgba(255, 224, 102, 0.28)',
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
