import { useState } from 'react';
import { Award, Bike, RotateCcw, Smartphone, Star, Store, X } from 'lucide-react';
import type { TokenKind, TokenSticker } from '../types/index.ts';

interface TokenStickerModalProps {
  isOpen: boolean;
  tokens: TokenSticker[];
  totalPoints: number;
  unlockedDiscountPct: number;
  freeDessertUnlocked: boolean;
  lastAddedId: string | null;
  onClose: () => void;
  onEarnToken: (kind: TokenKind, sourceLabel: string) => Promise<void>;
  onResetSheet: () => Promise<void>;
}

const RESTAURANTS = [
  'Copper & Ember Kitchen',
  'Nizam Handi House',
  'Brioche & Grill Co.',
  'Savor Bistro',
  'Lune & Levain Bakery',
  'The Daily Bake Co.',
];

const RIDERS = ['Kabir Verma', 'Arjun Nair', 'Priya Singh', 'Zaid Khan'];

export function TokenStickerModal({
  isOpen,
  tokens,
  totalPoints,
  unlockedDiscountPct,
  freeDessertUnlocked,
  lastAddedId,
  onClose,
  onEarnToken,
  onResetSheet,
}: TokenStickerModalProps) {
  const [selectedRestaurant, setSelectedRestaurant] = useState(RESTAURANTS[0]);
  const [restaurantStars, setRestaurantStars] = useState(5);
  const [selectedRider, setSelectedRider] = useState(RIDERS[0]);
  const [riderStars, setRiderStars] = useState(5);
  const [playStars, setPlayStars] = useState(5);
  const [busyKind, setBusyKind] = useState<TokenKind | null>(null);

  if (!isOpen) return null;

  const isComplete = tokens.length >= 15;
  const slots = Array.from({ length: 15 }, (_, idx) => tokens[idx] ?? null);

  const handleEarn = async (kind: TokenKind, label: string) => {
    if (isComplete) return;
    setBusyKind(kind);
    try {
      await onEarnToken(kind, label);
    } finally {
      setBusyKind(null);
    }
  };

  const getTokenStyle = (kind: TokenKind) => {
    if (kind === 'gold') {
      return {
        bg: 'bg-gradient-to-br from-[#FDE047] via-[#EAB308] to-[#B45309] border-[#FEF08A] text-[#3B2200]',
        label: 'Gold',
        pts: '+3',
      };
    }
    if (kind === 'silver') {
      return {
        bg: 'bg-gradient-to-br from-[#F1F5F9] via-[#CBD5E1] to-[#64748B] border-[#E2E8F0] text-[#1E293B]',
        label: 'Silver',
        pts: '+2',
      };
    }
    return {
      bg: 'bg-gradient-to-br from-[#FDBA74] via-[#CD7F32] to-[#7C2D12] border-[#FED7AA] text-[#2B1002]',
      label: 'Bronze',
      pts: '+1',
    };
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sticker-page-title"
    >
      <div
        className="w-full max-w-3xl bg-[#FAF7F2] text-[#1A1310] rounded-[2rem] shadow-2xl border border-black/10 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#1C1410] text-[#FAF7F2] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#D89B72] mb-1">
              Savora Rewards · Sticker Album
            </p>
            <h2 id="sticker-page-title" className="font-display text-2xl font-semibold">
              15-Token Sticker Sheet
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right font-mono-tabular">
              <p className="text-lg font-semibold text-[#FAF7F2]">{tokens.length} / 15 Tokens</p>
              <p className="text-xs text-[#D89B72]">{totalPoints} Summation Points</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sticker album"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Reward Summation Banner */}
          <div className="bg-[#EFE8DD] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#1A1310]">
                {isComplete
                  ? freeDessertUnlocked
                    ? `Sheet Complete! ${unlockedDiscountPct}% Food Discount + Free Dessert Unlocked (${totalPoints} pts)`
                    : `Sheet Complete! ${unlockedDiscountPct}% Food Discount Unlocked (${totalPoints} pts)`
                  : `Collect ${15 - tokens.length} more sticker${
                      15 - tokens.length === 1 ? '' : 's'
                    } to unlock a points-based food discount & free dessert`}
              </p>
              <p className="text-xs text-[#594E45]">
                Bronze (Rider) = 1 pt · Silver (Restaurant) = 2 pts · Gold (Google Play) = 3 pts.
                15–24 pts → 15% off · 25–34 pts → 22% off · 35–45 pts →{' '}
                <strong className="text-[#8E532E]">30% off + Free Dessert</strong>.
              </p>
            </div>
            {isComplete && (
              <button
                type="button"
                onClick={onResetSheet}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C1410] hover:bg-[#C86832] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start New Sheet</span>
              </button>
            )}
          </div>

          {/* 15 Gray-to-Sticker Circles Grid */}
          <div className="bg-white rounded-3xl p-5 border border-black/10">
            <div className="grid grid-cols-5 gap-3 sm:gap-4 justify-items-center">
              {slots.map((token, idx) => {
                if (!token) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#D8D3CC] border-2 border-dashed border-[#AFA89E] flex flex-col items-center justify-center text-[#78716A] select-none"
                      title={`Empty Sticker Slot ${idx + 1}`}
                    >
                      <span className="font-mono-tabular text-xs font-semibold">{idx + 1}</span>
                    </div>
                  );
                }

                const style = getTokenStyle(token.kind);
                const isJustStamped = token.id === lastAddedId;

                return (
                  <div
                    key={token.id}
                    title={token.sourceLabel}
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 shadow-md flex flex-col items-center justify-center ${
                      style.bg
                    } ${isJustStamped ? 'animate-sticker-stamp' : ''}`}
                  >
                    <Award className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5" />
                    <span className="text-[10px] font-bold leading-none">{style.label}</span>
                    <span className="font-mono-tabular text-[9px] font-semibold opacity-90">
                      {style.pts} pt
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Rating Triggers to Earn Silver, Bronze, Gold Stickers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#F2ECE3] rounded-2xl p-4 border border-black/8 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A1310]">
                    <Store className="w-4 h-4 text-[#64748B]" />
                    <span>Rate Restaurant</span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#475569]">
                    Silver (+2 pts)
                  </span>
                </div>

                <select
                  value={selectedRestaurant}
                  onChange={(e) => setSelectedRestaurant(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-black/10 text-xs"
                >
                  {RESTAURANTS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRestaurantStars(n)}
                      aria-label={`Rate restaurant ${n} stars`}
                      className="cursor-pointer p-0.5"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          n <= restaurantStars
                            ? 'fill-[#C86832] text-[#C86832]'
                            : 'text-[#B5A99B]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={isComplete || busyKind !== null}
                onClick={() =>
                  handleEarn('silver', `Rated ${selectedRestaurant} (${restaurantStars}★)`)
                }
                className="w-full py-2.5 rounded-full bg-[#334155] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45"
              >
                {busyKind === 'silver' ? 'Stamping...' : 'Submit & Get Silver'}
              </button>
            </div>

            <div className="bg-[#F2ECE3] rounded-2xl p-4 border border-black/8 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A1310]">
                    <Bike className="w-4 h-4 text-[#9A3412]" />
                    <span>Rate Rider</span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#9A3412]">
                    Bronze (+1 pt)
                  </span>
                </div>

                <select
                  value={selectedRider}
                  onChange={(e) => setSelectedRider(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-black/10 text-xs"
                >
                  {RIDERS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRiderStars(n)}
                      aria-label={`Rate rider ${n} stars`}
                      className="cursor-pointer p-0.5"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          n <= riderStars ? 'fill-[#C86832] text-[#C86832]' : 'text-[#B5A99B]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={isComplete || busyKind !== null}
                onClick={() => handleEarn('bronze', `Rated Rider ${selectedRider} (${riderStars}★)`)}
                className="w-full py-2.5 rounded-full bg-[#9A3412] hover:bg-[#7C2D12] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45"
              >
                {busyKind === 'bronze' ? 'Stamping...' : 'Submit & Get Bronze'}
              </button>
            </div>

            <div className="bg-[#F2ECE3] rounded-2xl p-4 border border-black/8 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A1310]">
                    <Smartphone className="w-4 h-4 text-[#B45309]" />
                    <span>Google Play</span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#B45309]">
                    Gold (+3 pts)
                  </span>
                </div>

                <p className="text-xs text-[#594E45] leading-snug">
                  Rate Savora on Google Play Store to earn our highest-value Gold sticker.
                </p>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPlayStars(n)}
                      aria-label={`Rate app ${n} stars on Google Play`}
                      className="cursor-pointer p-0.5"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          n <= playStars ? 'fill-[#EAB308] text-[#B45309]' : 'text-[#B5A99B]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={isComplete || busyKind !== null}
                onClick={() => handleEarn('gold', `Google Play Review (${playStars}★)`)}
                className="w-full py-2.5 rounded-full bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45"
              >
                {busyKind === 'gold' ? 'Stamping...' : 'Rate & Get Gold'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
