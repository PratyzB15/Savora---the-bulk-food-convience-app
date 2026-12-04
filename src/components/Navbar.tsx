import { useEffect, useState } from 'react';
import { Award, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  tokenCount: number;
  onOpenCart: () => void;
  onOpenTokens: () => void;
}

const NAV_TOUR_STEPS = [
  {
    key: 'crowddrops',
    title: 'CrowdDrops',
    href: '#crowddrops',
    tip: 'Pool food cravings with others to unlock steep group discounts on fresh restaurant meals.',
  },
  {
    key: 'surplus',
    title: 'Surplus & Surprise Bags',
    href: '#surplus',
    tip: 'Rescue unsold bakery treats with clear pickup/consume-by times or grab mystery Surprise Bags.',
  },
  {
    key: 'charity',
    title: 'NGO Charity Bulk',
    href: '#charity',
    tip: 'Sponsor subsidized meals for orphanages & shelters—and unlock instant discounts on your own bag.',
  },
  {
    key: 'tiffin',
    title: 'Homemade Tiffins',
    href: '#tiffin',
    tip: 'Subscribe weekly or monthly to local dabba walas for everyday dal-roti-chawal meals.',
  },
  {
    key: 'billsplit',
    title: 'Group Bill Split',
    href: '#billsplit',
    tip: 'Split group orders by item or evenly so everyone pays their exact share in-app.',
  },
  {
    key: 'tokens',
    title: 'Token Sticker Rewards',
    href: '#tokens',
    tip: 'Collect 15 rating stickers for food discounts—or reach 35+ pts for 30% Off + a Free Dessert!',
  },
] as const;

export function Navbar({
  cartCount,
  tokenCount,
  onOpenCart,
  onOpenTokens,
}: NavbarProps) {
  const [tourIndex, setTourIndex] = useState<number | null>(0);

  useEffect(() => {
    if (tourIndex === null) return;
    const timer = setTimeout(() => {
      setTourIndex((prev) => {
        if (prev === null) return null;
        return prev + 1 < NAV_TOUR_STEPS.length ? prev + 1 : null;
      });
    }, 6000);
    return () => clearTimeout(timer);
  }, [tourIndex]);

  const activeStepKey = tourIndex !== null ? NAV_TOUR_STEPS[tourIndex]?.key : null;

  const renderCallout = (
    stepKey: (typeof NAV_TOUR_STEPS)[number]['key'],
    align: 'center' | 'right' = 'center'
  ) => {
    if (activeStepKey !== stepKey || tourIndex === null) return null;
    const step = NAV_TOUR_STEPS[tourIndex];

    return (
      <div
        role="note"
        className={`hidden md:block absolute top-full mt-3.5 w-64 bg-[#FAF7F2] text-[#1A1310] rounded-2xl p-3.5 shadow-2xl border border-black/15 z-50 ${
          align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'
        }`}
      >
        {/* Upward Pointer Arrow */}
        <div
          aria-hidden="true"
          className={`absolute -top-2 w-4 h-4 bg-[#FAF7F2] border-l border-t border-black/15 rotate-45 ${
            align === 'right' ? 'right-6' : 'left-1/2 -translate-x-1/2'
          }`}
        />
        <div className="relative space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-[#8E532E]">{step.title}</span>
            <button
              type="button"
              onClick={() => setTourIndex(null)}
              aria-label="Dismiss guide"
              className="w-5 h-5 rounded-full hover:bg-black/10 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3 h-3 text-[#594E45]" />
            </button>
          </div>
          <p className="text-xs text-[#4D433B] leading-snug">{step.tip}</p>
          <div className="flex items-center justify-between pt-1 text-[11px] text-[#7A6F64]">
            <span className="font-mono-tabular">
              {tourIndex + 1} / {NAV_TOUR_STEPS.length}
            </span>
            <button
              type="button"
              onClick={() =>
                setTourIndex((prev) =>
                  prev !== null && prev + 1 < NAV_TOUR_STEPS.length ? prev + 1 : null
                )
              }
              className="font-semibold text-[#C86832] hover:underline cursor-pointer"
            >
              {tourIndex + 1 < NAV_TOUR_STEPS.length ? 'Next →' : 'Done'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-[#150F0C]/92 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1240px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-tight text-[#FAF7F2] whitespace-nowrap shrink-0"
        >
          Savora
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#D8CEC2]"
        >
          <div className="relative">
            <a
              href="#crowddrops"
              onClick={() => setTourIndex(null)}
              className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              CrowdDrops
            </a>
            {renderCallout('crowddrops')}
          </div>

          <div className="relative">
            <a
              href="#surplus"
              onClick={() => setTourIndex(null)}
              className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Surplus
            </a>
            {renderCallout('surplus')}
          </div>

          <div className="relative">
            <a
              href="#charity"
              onClick={() => setTourIndex(null)}
              className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Charity
            </a>
            {renderCallout('charity')}
          </div>

          <div className="relative">
            <a
              href="#tiffin"
              onClick={() => setTourIndex(null)}
              className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Tiffins
            </a>
            {renderCallout('tiffin')}
          </div>

          <div className="relative">
            <a
              href="#billsplit"
              onClick={() => setTourIndex(null)}
              className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Bill Split
            </a>
            {renderCallout('billsplit')}
          </div>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0 relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setTourIndex(null);
                onOpenTokens();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/20 hover:border-[#C86832] text-[#FAF7F2] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-[#E89B6C]" />
              <span>Tokens</span>
              <span className="font-mono-tabular text-[#E89B6C] font-semibold">
                {tokenCount}/15
              </span>
            </button>
            {renderCallout('tokens', 'right')}
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Order Bag</span>
            <span className="font-mono-tabular text-xs bg-black/25 px-1.5 py-0.5 rounded-full">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
