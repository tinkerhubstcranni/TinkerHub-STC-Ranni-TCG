import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { CardDefinition } from '../data/cards';
import { TradingCard } from './TradingCard';
import { soundEngine } from '../utils/soundEngine';

interface GalleryViewProps {
  cards: CardDefinition[];
  onOpenNewPack: () => void;
}

export function GalleryView({ cards, onOpenNewPack }: GalleryViewProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % cards.length));
        soundEngine.playCardSwipe();
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + cards.length) % cards.length,
        );
        soundEngine.playCardSwipe();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, cards.length]);

  const selectedCard = selectedIndex !== null ? cards[selectedIndex] : null;

  return (
    <div className="mx-auto w-full max-w-[1080px] px-4 pt-6 pb-16 sm:px-6">
      <div className="mb-8 flex flex-col items-center justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#f5f2eb] sm:text-3xl">
            Full Pack Spread
          </h1>
          <p className="mt-1 text-sm text-[#f5f2eb]/65">
            All 6 cards revealed · Click any card to inspect
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewPack}
          className="cursor-pointer rounded-lg bg-[#f5c542] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-[#0d1016] transition-transform duration-150 hover:scale-[1.02] hover:bg-[#ffcf56] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c542] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1016]"
        >
          Open Another Pack
        </button>
      </div>

      <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-x-7 sm:gap-y-10 md:grid-cols-3">
        {cards.map((card, index) => (
          <div key={card.id} className="flex flex-col">
            <TradingCard
              card={card}
              tiltIntensity={card.isRareHolo ? 18 : 13}
              showRareHalo={card.isRareHolo}
              onClick={() => {
                soundEngine.playCardReveal(card.isRareHolo ? 4 : index);
                setSelectedIndex(index);
              }}
              ariaLabel={`Inspect ${card.name}, ${card.role}`}
            />
            <div className="mt-3 flex items-baseline justify-between gap-2 px-0.5">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-[#f5f2eb]">
                  {card.name}
                </p>
                <p className="truncate text-xs text-[#f5f2eb]/60">
                  {card.role}
                  {card.isRareHolo ? ' · Rare Holo' : ''}
                </p>
              </div>
              <span
                className={`shrink-0 font-mono text-[11px] tabular-nums ${
                  card.isRareHolo ? 'font-bold text-[#ffe57f]' : 'text-[#f5f2eb]/50'
                }`}
              >
                {card.orderLabel}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Enlarged Inspection Modal */}
      {selectedCard && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Inspecting ${selectedCard.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative flex w-full max-w-[460px] flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close card preview"
              className="absolute -top-12 right-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#f5f2eb] transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c542]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex w-full items-center justify-center gap-3 sm:gap-5">
              <button
                type="button"
                aria-label="Previous card"
                onClick={() => {
                  soundEngine.playCardSwipe();
                  setSelectedIndex((selectedIndex - 1 + cards.length) % cards.length);
                }}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#151a24]/90 text-[#f5f2eb] transition-colors hover:border-[#f5c542]/60 hover:text-[#ffe57f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c542]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="w-full max-w-[320px] sm:max-w-[345px]">
                <TradingCard
                  card={selectedCard}
                  tiltIntensity={selectedCard.isRareHolo ? 20 : 15}
                  showRareHalo={selectedCard.isRareHolo}
                />
              </div>

              <button
                type="button"
                aria-label="Next card"
                onClick={() => {
                  soundEngine.playCardSwipe();
                  setSelectedIndex((selectedIndex + 1) % cards.length);
                }}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#151a24]/90 text-[#f5f2eb] transition-colors hover:border-[#f5c542]/60 hover:text-[#ffe57f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c542]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 text-center">
              <p className="font-display text-lg font-bold text-[#f5f2eb]">{selectedCard.name}</p>
              <p className="mt-1 text-sm text-[#f5f2eb]/70">
                {selectedCard.role} · HP {selectedCard.hp} ·{' '}
                <span className={selectedCard.isRareHolo ? 'font-semibold text-[#ffe57f]' : ''}>
                  {selectedCard.rarityLabel}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
