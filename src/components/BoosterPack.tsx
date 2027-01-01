import { useRef, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

export type PackPhase = 'sealed' | 'anticipate' | 'ripping';

const PACK_COVER_URL = './assets/aistudio/Core_Pack__Cosmic_Silhouettes_6c506b39.png';

interface BoosterPackProps {
  phase: PackPhase;
  onRip: (origin: { x: number; y: number; width: number }) => void;
}

export function BoosterPack({ phase, onRip }: BoosterPackProps) {
  const packRef = useRef<HTMLButtonElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 42 });
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (phase !== 'sealed') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 18,
      ry: (px - 0.5) * 20,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handlePointerEnter = () => {
    if (phase !== 'sealed') return;
    setHovered(true);
    soundEngine.playHoverTick();
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 42 });
  };

  const handleClick = () => {
    if (phase !== 'sealed' || !packRef.current) return;
    const rect = packRef.current.getBoundingClientRect();
    onRip({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height * 0.13,
      width: rect.width,
    });
  };

  const isInteractive = phase === 'sealed';
  const tiltTransform =
    phase === 'sealed'
      ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${hovered ? 1.03 : 1})`
      : undefined;

  return (
    <div className="perspective-stage relative flex flex-col items-center justify-center">
      {/* Ground contact shadow + golden cosmic aura underneath pack */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-8 h-10 w-64 rounded-full blur-2xl transition-opacity duration-500 ${
          phase === 'ripping' ? 'opacity-0' : hovered ? 'opacity-90' : 'opacity-60'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(245, 197, 66, 0.48) 0%, rgba(124, 58, 237, 0.28) 52%, transparent 82%)',
        }}
      />

      <div className={phase === 'sealed' && !hovered ? 'pack-float' : ''}>
        <button
          ref={packRef}
          type="button"
          onClick={handleClick}
          onPointerMove={handlePointerMove}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          disabled={!isInteractive}
          aria-label="Open sealed Core Pack containing 6 collectible cards"
          className={`preserve-3d group relative block h-[444px] w-[296px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c542] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0d1016] sm:h-[486px] sm:w-[324px] ${
            phase === 'anticipate' ? 'pack-anticipate' : ''
          }`}
          style={{
            transform: tiltTransform,
            transition: hovered
              ? 'transform 110ms cubic-bezier(0.2, 0.8, 0.2, 1)'
              : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Seam golden light flare erupting on tear */}
          {phase === 'ripping' && (
            <div
              aria-hidden="true"
              className="seam-flare-anim pointer-events-none absolute top-[11%] left-[-12%] z-30 h-14 w-[124%] rounded-full blur-xl"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, #f5c542 25%, #ffffff 50%, #f5c542 75%, transparent 100%)',
              }}
            />
          )}

          {/* ===== TOP TEAR-OFF FOIL STRIP (top 13% of pack) ===== */}
          <div
            className={`absolute top-0 right-0 left-0 z-20 h-[13%] origin-left overflow-hidden rounded-t-[10px] border-x border-t border-white/25 bg-[#12174a] shadow-md ${
              phase === 'ripping' ? 'strip-tear-off' : ''
            }`}
          >
            {/* Full cover aligned to top 13% */}
            {!imgError && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[769.23%]"
              >
                <img
                  src={PACK_COVER_URL}
                  alt=""
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {/* Foil edge depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, rgba(0,0,0,0.42) 0%, rgba(255,255,255,0.22) 6%, transparent 16%, transparent 84%, rgba(255,255,255,0.22) 94%, rgba(0,0,0,0.44) 100%)',
              }}
            />

            {/* Crimped foil ribs overlaid cleanly across top seal */}
            <div
              aria-hidden="true"
              className="foil-crimp pointer-events-none absolute inset-x-0 top-0 h-[62%] opacity-65 mix-blend-overlay"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[62%] bg-gradient-to-b from-white/20 via-transparent to-black/25"
            />

            {/* Dynamic foil highlight following tilt */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-color-dodge transition-opacity duration-200"
              style={{
                opacity: hovered ? 0.58 : 0.25,
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.92) 0%, rgba(245,197,66,0.42) 40%, transparent 70%)`,
              }}
            />

            {/* Perforation tear indicator */}
            <div className="absolute inset-x-3 bottom-0 border-b-[2px] border-dashed border-[#ffe57f]/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
          </div>

          {/* Side tear notches on perforation seam */}
          {phase !== 'ripping' && (
            <>
              <div
                aria-hidden="true"
                className={`absolute top-[12.1%] -left-1.5 z-30 h-3 w-3 rotate-45 rounded-[1px] bg-[#0d1016] transition-transform duration-200 ${
                  hovered ? 'scale-125' : ''
                }`}
              />
              <div
                aria-hidden="true"
                className={`absolute top-[12.1%] -right-1.5 z-30 h-3 w-3 rotate-45 rounded-[1px] bg-[#0d1016] transition-transform duration-200 ${
                  hovered ? 'scale-125' : ''
                }`}
              />
            </>
          )}

          {/* ===== MAIN FOIL WRAPPER BODY (bottom 87%) ===== */}
          <div
            className={`absolute right-0 bottom-0 left-0 z-10 h-[87%] overflow-hidden rounded-b-[10px] border-x border-b border-white/20 bg-[#12174a] shadow-[0_32px_70px_rgba(0,0,0,0.75),0_0_0_1px_rgba(245,197,66,0.28)] ${
              phase === 'ripping' ? 'body-drop-away' : ''
            }`}
          >
            {/* Full cover artwork aligned seamlessly beneath the top tear strip */}
            {!imgError ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[114.94%]"
              >
                <img
                  src={PACK_COVER_URL}
                  alt="Core Pack booster pack cover"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div
                className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
                style={{
                  background:
                    'linear-gradient(155deg, #16235c 0%, #3b1d7a 45%, #0c1330 100%)',
                }}
              >
                <span className="font-display text-3xl font-extrabold text-[#f5c542]">
                  CORE PACK
                </span>
              </div>
            )}

            {/* Metallic foil wrapper side-crease shading */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, rgba(0,0,0,0.44) 0%, rgba(255,255,255,0.2) 5%, transparent 15%, transparent 85%, rgba(255,255,255,0.2) 95%, rgba(0,0,0,0.46) 100%)',
              }}
            />

            {/* Prismatic holographic foil layer responding to mouse */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-color-dodge transition-opacity duration-300"
              style={{
                opacity: hovered ? 0.52 : 0.24,
                backgroundImage:
                  'linear-gradient(122deg, rgba(255,80,170,0.0) 10%, rgba(255,220,100,0.52) 30%, rgba(80,235,255,0.48) 50%, rgba(190,115,255,0.5) 70%, rgba(255,220,100,0.0) 88%)',
                backgroundSize: '220% 220%',
                backgroundPosition: `${tilt.gx}% ${tilt.gy}%`,
              }}
            />

            {/* Diagonal micro-foil sheen sweep animation */}
            <div
              aria-hidden="true"
              className="foil-sweep-anim pointer-events-none absolute inset-y-0 left-0 w-24"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)',
                mixBlendMode: 'overlay',
              }}
            />

            {/* Pointer specular hotspot glare */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{
                opacity: hovered ? 0.65 : 0.2,
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.58) 0%, rgba(255,235,170,0.18) 28%, transparent 58%)`,
                mixBlendMode: 'soft-light',
              }}
            />

            {/* Bottom metallic crimp seal overlaid cleanly */}
            <div
              aria-hidden="true"
              className="foil-crimp pointer-events-none absolute inset-x-0 bottom-0 h-7 border-t border-white/25 opacity-70 mix-blend-overlay"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-black/35 to-transparent"
            />
          </div>
        </button>
      </div>

      {/* Quiet unboxed action cue below pack */}
      <p
        className={`mt-9 text-sm tracking-wide text-[#f5f2eb]/75 transition-opacity duration-300 ${
          phase === 'sealed' ? 'opacity-100' : 'opacity-0'
        }`}
      >
        Click the pack to tear it open
      </p>
    </div>
  );
}
