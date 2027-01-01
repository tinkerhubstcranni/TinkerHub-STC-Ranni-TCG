import { useCallback, useEffect, useRef, useState } from 'react';
import { LayoutGrid, RotateCcw } from 'lucide-react';
import { DECK_CARDS } from './data/cards';
import { BoosterPack, type PackPhase } from './components/BoosterPack';
import { CardBack } from './components/CardBack';
import { GalleryView } from './components/GalleryView';
import { ParticleCanvas, type ParticleCanvasHandle } from './components/ParticleCanvas';
import { TradingCard } from './components/TradingCard';
import { soundEngine } from './utils/soundEngine';

type AppStage = 'pack' | 'deck' | 'gallery';

export default function App() {
  const [stage, setStage] = useState<AppStage>('pack');
  const [packPhase, setPackPhase] = useState<PackPhase>('sealed');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [maxRevealedIndex, setMaxRevealedIndex] = useState(-1);
  const [isSwipingOut, setIsSwipingOut] = useState(false);
  const [rareSequence, setRareSequence] = useState<'idle' | 'anticipation' | 'revealed'>('idle');
  const [showRareFlash, setShowRareFlash] = useState(false);
  const [cardAnimKey, setCardAnimKey] = useState(0);

  const particlesRef = useRef<ParticleCanvasHandle | null>(null);
  const cardStageRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Preload card back and cards 1–6 sequentially after the pack cover renders first
  useEffect(() => {
    let cancelled = false;
    const urls = [
      './assets/aistudio/Cosmic_Golden_Star_Emblem_81a225fc.png',
      ...DECK_CARDS.map((card) => card.imageUrl),
    ];

    const preloadNext = (idx: number) => {
      if (cancelled || idx >= urls.length) return;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => preloadNext(idx + 1);
      img.onerror = () => preloadNext(idx + 1);
      img.src = urls[idx];
    };

    const startId = window.setTimeout(() => preloadNext(0), 250);
    return () => {
      cancelled = true;
      window.clearTimeout(startId);
      clearTimers();
    };
  }, [clearTimers]);

  const getStageCenter = useCallback(() => {
    if (cardStageRef.current) {
      const rect = cardStageRef.current.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
    return { x: window.innerWidth / 2, y: window.innerHeight * 0.48 };
  }, []);

  const handleRipPack = useCallback(
    (origin: { x: number; y: number; width: number }) => {
      if (packPhase !== 'sealed') return;
      soundEngine.unlock();
      soundEngine.playPackShake();
      setPackPhase('anticipate');

      schedule(() => {
        setPackPhase('ripping');
        soundEngine.playPackRip();
        particlesRef.current?.burstPackRip(origin.x, origin.y, origin.width);
      }, 330);

      schedule(() => {
        setStage('deck');
        setCurrentIndex(0);
        setMaxRevealedIndex(0);
        setRareSequence('idle');
        setCardAnimKey((k) => k + 1);

        const center = getStageCenter();
        soundEngine.playCardReveal(0);
        particlesRef.current?.burstCardReveal(center.x, center.y, DECK_CARDS[0].particleColors);
      }, 1020);
    },
    [packPhase, schedule, getStageCenter],
  );

  const revealRareCard = useCallback(() => {
    setRareSequence('anticipation');
    soundEngine.playRareAnticipation();

    // Hold on pulsing golden card back briefly before flipping into Card 6
    schedule(() => {
      setRareSequence('revealed');
      setShowRareFlash(true);
      const center = getStageCenter();
      soundEngine.playRareHolographicReveal();
      particlesRef.current?.burstRareHolographic(center.x, center.y);

      schedule(() => {
        setShowRareFlash(false);
      }, 860);
    }, 520);
  }, [schedule, getStageCenter]);

  const handleAdvanceCard = useCallback(() => {
    if (stage !== 'deck' || isSwipingOut || rareSequence === 'anticipation') return;
    soundEngine.unlock();

    const currentCard = DECK_CARDS[currentIndex];
    const center = getStageCenter();

    // Clicking the already-revealed rare holographic card triggers an extra sparkle burst
    if (currentIndex === DECK_CARDS.length - 1) {
      soundEngine.playRareHolographicReveal();
      particlesRef.current?.burstRareHolographic(center.x, center.y);
      setShowRareFlash(true);
      schedule(() => setShowRareFlash(false), 700);
      return;
    }

    const nextIndex = currentIndex + 1;
    setIsSwipingOut(true);
    soundEngine.playCardSwipe();
    particlesRef.current?.burstCardSwipe(center.x - 40, center.y, currentCard.particleColors);

    schedule(() => {
      setIsSwipingOut(false);
      setCurrentIndex(nextIndex);
      setMaxRevealedIndex((prev) => Math.max(prev, nextIndex));
      setCardAnimKey((k) => k + 1);

      const nextCard = DECK_CARDS[nextIndex];
      if (nextCard.isRareHolo) {
        revealRareCard();
      } else {
        setRareSequence('idle');
        soundEngine.playCardReveal(nextIndex);
        const nextCenter = getStageCenter();
        particlesRef.current?.burstCardReveal(nextCenter.x, nextCenter.y, nextCard.particleColors);
      }
    }, 320);
  }, [stage, isSwipingOut, rareSequence, currentIndex, getStageCenter, schedule, revealRareCard]);

  const handleJumpToCard = useCallback(
    (index: number) => {
      if (index > maxRevealedIndex || index === currentIndex || isSwipingOut) return;
      if (rareSequence === 'anticipation') return;
      soundEngine.unlock();
      setCurrentIndex(index);
      setCardAnimKey((k) => k + 1);

      const card = DECK_CARDS[index];
      if (card.isRareHolo) {
        setRareSequence('revealed');
        soundEngine.playRareHolographicReveal();
        const center = getStageCenter();
        particlesRef.current?.burstRareHolographic(center.x, center.y);
      } else {
        setRareSequence('idle');
        soundEngine.playCardReveal(index);
      }
    },
    [maxRevealedIndex, currentIndex, isSwipingOut, rareSequence, getStageCenter],
  );

  const handleOpenGallery = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playGalleryFan();
    setStage('gallery');
  }, []);

  const handleResetPack = useCallback(() => {
    clearTimers();
    soundEngine.unlock();
    soundEngine.playHoverTick();
    setStage('pack');
    setPackPhase('sealed');
    setCurrentIndex(0);
    setMaxRevealedIndex(-1);
    setIsSwipingOut(false);
    setRareSequence('idle');
    setShowRareFlash(false);
    setCardAnimKey((k) => k + 1);
  }, [clearTimers]);

  // Keyboard shortcuts during deck reveal
  useEffect(() => {
    if (stage !== 'deck') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLButtonElement && (e.key === 'Enter' || e.key === ' ')) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        if (currentIndex < DECK_CARDS.length - 1) {
          handleAdvanceCard();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (currentIndex > 0) {
          handleJumpToCard(currentIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, currentIndex, handleAdvanceCard, handleJumpToCard]);

  const activeCard = DECK_CARDS[currentIndex];
  const remainingCards = DECK_CARDS.slice(currentIndex + 1, currentIndex + 4);
  const isRareRevealed = stage === 'deck' && activeCard.isRareHolo && rareSequence === 'revealed';
  const ambientMode: 'none' | 'pack' | 'rare' =
    stage === 'pack' && packPhase === 'sealed'
      ? 'pack'
      : isRareRevealed
        ? 'rare'
        : 'none';

  return (
    <div
      className={`pack-tabletop relative flex min-h-screen flex-col transition-all duration-700 ${
        isRareRevealed ? 'pack-tabletop-rare' : ''
      }`}
    >
      {/* Full-viewport particle FX canvas */}
      <ParticleCanvas ref={particlesRef} ambientMode={ambientMode} />

      {/* Brief radiant golden flash on rare holographic reveal */}
      {showRareFlash && (
        <div
          aria-hidden="true"
          className="rare-flash-anim pointer-events-none fixed inset-0 z-30"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(255, 244, 180, 0.85) 0%, rgba(245, 197, 66, 0.35) 38%, transparent 72%)',
          }}
        />
      )}

      {/* Main Interactive Stage */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-8">
        {stage === 'pack' && (
          <div className="flex flex-col items-center justify-center py-6">
            <BoosterPack phase={packPhase} onRip={handleRipPack} />
          </div>
        )}

        {stage === 'deck' && (
          <div className="flex w-full max-w-[920px] flex-col items-center justify-center pt-1 pb-4">
            {/* Stacked Deck Arena */}
            <div
              ref={cardStageRef}
              className="perspective-stage relative flex h-[438px] w-[308px] items-center justify-center sm:h-[476px] sm:w-[336px]"
            >
              {/* Soft themed ambient spotlight behind active card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-12 rounded-full blur-3xl transition-all duration-700"
                style={{
                  background: `radial-gradient(circle, ${
                    rareSequence === 'anticipation'
                      ? 'rgba(245, 197, 66, 0.55)'
                      : activeCard.glowColor
                  } 0%, transparent 70%)`,
                  opacity: isSwipingOut ? 0.25 : 0.85,
                }}
              />

              {/* Remaining cards peeking underneath (gives tactile deck thickness) */}
              {remainingCards
                .slice()
                .reverse()
                .map((upcomingCard, reverseIdx) => {
                  const depth = remainingCards.length - reverseIdx;
                  const offsetX = depth * 9;
                  const offsetY = depth * 7;
                  const rotate = depth * 2.2;
                  const isNextRare = upcomingCard.isRareHolo && depth === 1;
                  return (
                    <div
                      key={upcomingCard.id}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-all duration-300"
                      style={{
                        transform: `translate3d(${offsetX}px, ${offsetY}px, ${-depth * 24}px) rotate(${rotate}deg) scale(${
                          1 - depth * 0.032
                        })`,
                        opacity: 0.9 - depth * 0.14,
                        zIndex: 5 - depth,
                      }}
                    >
                      <CardBack
                        rareGlow={isNextRare}
                        className={isNextRare ? 'shadow-[0_0_32px_rgba(245,197,66,0.48)]' : ''}
                      />
                    </div>
                  );
                })}

              {/* Active Card Layer */}
              <div
                key={cardAnimKey}
                className={`preserve-3d absolute inset-0 z-20 ${
                  isSwipingOut ? 'pointer-events-none' : 'card-rise-in'
                }`}
                style={{
                  transform: isSwipingOut
                    ? 'translate3d(-128%, -28px, 60px) rotate(-18deg) scale(0.9)'
                    : undefined,
                  opacity: isSwipingOut ? 0 : undefined,
                  transition: isSwipingOut
                    ? 'transform 320ms cubic-bezier(0.55, 0.06, 0.68, 0.19), opacity 280ms ease-out'
                    : undefined,
                }}
              >
                {activeCard.isRareHolo && rareSequence === 'anticipation' ? (
                  <div className="rare-back-anticipate h-full w-full">
                    <CardBack rareGlow />
                  </div>
                ) : (
                  <TradingCard
                    card={activeCard}
                    tiltIntensity={activeCard.isRareHolo ? 19 : 14}
                    showRareHalo={activeCard.isRareHolo}
                    onClick={handleAdvanceCard}
                    ariaLabel={
                      activeCard.isRareHolo
                        ? `Rare Holographic card: ${activeCard.name}, ${activeCard.role}. Click for sparkle burst.`
                        : `Card ${currentIndex + 1} of 6: ${activeCard.name}, ${activeCard.role}. Click to reveal next card.`
                    }
                  />
                )}
              </div>
            </div>

            {/* Active Card Metadata Caption (unboxed, clean typographic hierarchy) */}
            <div className="mt-7 flex flex-col items-center text-center">
              <div className="flex items-center gap-2.5 text-xs font-medium tracking-wide text-[#f5f2eb]/65">
                <span className="font-mono tabular-nums">{activeCard.orderLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{activeCard.role}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    activeCard.isRareHolo && rareSequence !== 'anticipation'
                      ? 'font-semibold text-[#ffe57f]'
                      : ''
                  }
                >
                  {activeCard.isRareHolo && rareSequence === 'anticipation'
                    ? 'Incoming Rare...'
                    : activeCard.rarityLabel}
                </span>
              </div>
              <h1
                className={`mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-[28px] ${
                  activeCard.isRareHolo && rareSequence === 'revealed'
                    ? 'text-[#ffe899]'
                    : 'text-[#f5f2eb]'
                }`}
              >
                {activeCard.isRareHolo && rareSequence === 'anticipation'
                  ? 'Something Rare...'
                  : activeCard.name}
              </h1>
            </div>

            {/* Primary Deck Actions (shown after final card is revealed) */}
            {currentIndex === DECK_CARDS.length - 1 && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenGallery}
                  disabled={rareSequence === 'anticipation'}
                  className="flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-[#f5c542] px-6 text-sm font-semibold whitespace-nowrap text-[#0d1016] shadow-[0_0_26px_rgba(245,197,66,0.38)] transition-transform duration-150 hover:scale-[1.02] hover:bg-[#ffcf56] active:scale-[0.98] disabled:opacity-50"
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span>View All 6 Cards</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetPack}
                  className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/8 px-5 text-sm font-medium whitespace-nowrap text-[#f5f2eb] transition-colors hover:border-white/30 hover:bg-white/14"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Open Another Pack</span>
                </button>
              </div>
            )}
          </div>
        )}

        {stage === 'gallery' && (
          <GalleryView cards={DECK_CARDS} onOpenNewPack={handleResetPack} />
        )}
      </main>
    </div>
  );
}
