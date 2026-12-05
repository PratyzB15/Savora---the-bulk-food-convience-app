'use client';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { ArrowUpDown, Award, Filter, Gamepad2, ShoppingBag, X } from 'lucide-react';
import type { PriceBracketFilter, RatingSortOrder } from '../types/index.ts';

interface NavbarProps {
  cartCount: number;
  tokenCount: number;
  priceFilter: PriceBracketFilter;
  ratingSort: RatingSortOrder;
  onChangePriceFilter: (next: PriceBracketFilter) => void;
  onChangeRatingSort: (next: RatingSortOrder) => void;
  onOpenCart: () => void;
  onOpenTokens: () => void;
  onOpenArcade: () => void;
  chatbotSlot?: ReactNode;
}

const NAV_TOUR_STEPS = [
  {
    key: 'crowddrops',
    title: 'CrowdDrops',
    tip: 'Pool food cravings with others to unlock steep group discounts on fresh restaurant meals.',
  },
  {
    key: 'tiffin',
    title: 'Homemade Tiffins',
    tip: 'Subscribe weekly or monthly to local dabba walas for everyday dal-roti-chawal meals.',
  },
  {
    key: 'gym',
    title: 'Gym & Protein Fuel',
    tip: 'High-protein quinoa bowls, low-calorie salads, and zero-sugar whey milkshakes from campus athletic cafes.',
  },
  {
    key: 'surplus',
    title: 'After-7PM Fresh · Available After 7 PM',
    tip: 'Same-day oven-fresh evening batches released by local bakeries & kitchens—exclusively available only after 7:00 PM at sharp discounts.',
  },
  {
    key: 'festivals',
    title: '32 Indian Festivals Calendar',
    tip: 'Authentic regional dishes across 32 Indian festivals—order 3 or 4 packs to unlock festive discounts!',
  },
  {
    key: 'charity',
    title: 'NGO Charity Bulk',
    tip: 'Sponsor subsidized meals for orphanages & shelters — and unlock instant discounts on your own bag.',
  },
  {
    key: 'recovery',
    title: 'Automatic Order Recovery',
    tip: 'If a kitchen cancels mid-prep, Savora instantly matches nearby dishes, compares price & ETA, and adjusts your original payment.',
  },
  {
    key: 'schedule',
    title: 'Schedule Order',
    tip: 'Order now and feast later! Pick your dish and choose an available delivery time slot with instant ready alerts.',
  },
  {
    key: 'arcade',
    title: 'Food Mini-Games Arcade',
    tip: 'Click Arcade to launch 5 playable food mini-games inside a modal and win 2–3 rounds in a row for up to 20% off!',
  },
  {
    key: 'billsplit',
    title: 'Group Bill Split',
    tip: 'Split group orders by item or evenly so everyone pays their exact share in-app.',
  },
  {
    key: 'tokens',
    title: 'Token Sticker Rewards',
    tip: 'Collect 15 rating stickers for food discounts — or reach 35+ pts for 30% Off + a Free Dessert!',
  },
] as const;

type TourStepKey = (typeof NAV_TOUR_STEPS)[number]['key'];

export function Navbar({
  cartCount,
  tokenCount,
  priceFilter,
  ratingSort,
  onChangePriceFilter,
  onChangeRatingSort,
  onOpenCart,
  onOpenTokens,
  onOpenArcade,
  chatbotSlot,
}: NavbarProps) {
  const [tourIndex, setTourIndex] = useState<number | null>(0);

  useEffect(() => {
    if (tourIndex === null) return;
    const timer = setTimeout(() => {
      setTourIndex((prev) => {
        if (prev === null) return null;
        return prev + 1 < NAV_TOUR_STEPS.length ? prev + 1 : null;
      });
    }, 5500);
    return () => clearTimeout(timer);
  }, [tourIndex]);

  const activeStepKey = tourIndex !== null ? NAV_TOUR_STEPS[tourIndex]?.key : null;

  const renderCallout = (
    stepKey: TourStepKey,
    align: 'left' | 'center' | 'right' = 'center'
  ) => {
    if (activeStepKey !== stepKey || tourIndex === null) return null;
    const step = NAV_TOUR_STEPS[tourIndex];

    const alignPos =
      align === 'left'
        ? 'left-0'
        : align === 'right'
          ? 'right-0'
          : 'left-1/2 -translate-x-1/2';

    const arrowPos =
      align === 'left'
        ? 'left-5'
        : align === 'right'
          ? 'right-6'
          : 'left-1/2 -translate-x-1/2';

    return (
      <div
        role="note"
        className={`hidden md:block absolute top-full mt-3.5 w-64 bg-[#FAF7F2] text-[#1A1310] rounded-2xl p-3.5 shadow-2xl border border-black/15 z-50 ${alignPos}`}
      >
        {/* Upward Pointer Arrow */}
        <div
          aria-hidden="true"
          className={`absolute -top-2 w-4 h-4 bg-[#FAF7F2] border-l border-t border-black/15 rotate-45 ${arrowPos}`}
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
      <div className="w-full flex items-stretch">
        {/* Main Two-Row Full-Width Navigation Column */}
        <div className="flex-1 min-w-0">
          {/* Top Navigation Row */}
          <div className="w-full pl-2.5 sm:pl-4 pr-3 sm:pr-4 h-16 flex items-center justify-between gap-4">
            {/* Extreme-Left Custom Brand Logo + Savora Wordmark */}
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 mr-2 xl:mr-6 2xl:mr-10 group"
            >
              <svg
                width="36"
                height="36"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="shrink-0 transition-transform duration-200 group-hover:scale-105"
              >
                <circle cx="18" cy="18" r="17" fill="#C86832" fillOpacity="0.18" stroke="#E89B6C" strokeWidth="1.5" />
                <path
                  d="M18 7C18 7 20.5 9.8 18.8 12.2C18.1 13.1 17.8 14 18.3 14.8"
                  stroke="#E89B6C"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M14.2 9.4C14.2 9.4 15.6 11.2 14.6 12.8"
                  stroke="#FAF7F2"
                  strokeOpacity="0.7"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                <path
                  d="M21.8 9.4C21.8 9.4 23.2 11.2 22.2 12.8"
                  stroke="#FAF7F2"
                  strokeOpacity="0.7"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                <path
                  d="M9 22.5C9 17.8 13.03 14.5 18 14.5C22.97 14.5 27 17.8 27 22.5H9Z"
                  fill="#C86832"
                  stroke="#FAF7F2"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M7.5 25.2H28.5"
                  stroke="#FAF7F2"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="18" cy="14" r="1.4" fill="#FAF7F2" />
              </svg>
              <span className="font-display text-2xl font-semibold tracking-tight text-[#FAF7F2]">
                Savora
              </span>
            </a>

            <nav
              aria-label="Primary Navigation"
              className="hidden xl:flex flex-1 items-center justify-evenly gap-3 2xl:gap-5 text-[12.5px] 2xl:text-[13px] font-medium text-[#D8CEC2]"
            >
              <div className="relative">
                <a
                  href="#crowddrops"
                  onClick={() => setTourIndex(null)}
                  className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  CrowdDrops
                </a>
                {renderCallout('crowddrops', 'left')}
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
                  href="#gym"
                  onClick={() => setTourIndex(null)}
                  className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Gym Fuel
                </a>
                {renderCallout('gym')}
              </div>

              <div className="relative">
                <a
                  href="#surplus"
                  onClick={() => setTourIndex(null)}
                  title="Same-day fresh evening batches · Available only after 7:00 PM"
                  className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  After-7PM Fresh
                </a>
                {renderCallout('surplus')}
              </div>

              <div className="relative">
                <a
                  href="#festivals"
                  onClick={() => setTourIndex(null)}
                  className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 text-[#E89B6C]"
                >
                  Festivals
                </a>
                {renderCallout('festivals')}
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
                  href="#recovery"
                  onClick={() => setTourIndex(null)}
                  className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Order Recovery
                </a>
                {renderCallout('recovery')}
              </div>

              <div className="relative">
                <a
                  href="#schedule"
                  onClick={() => setTourIndex(null)}
                  className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Schedule Order
                </a>
                {renderCallout('schedule')}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setTourIndex(null);
                    onOpenArcade();
                  }}
                  className="inline-flex items-center gap-1 hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer text-[#E89B6C]"
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>Arcade</span>
                </button>
                {renderCallout('arcade')}
              </div>

              <div className="relative">
                <a
                  href="#billsplit"
                  onClick={() => setTourIndex(null)}
                  className="hover:text-[#FAF7F2] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Bill Split
                </a>
                {renderCallout('billsplit', 'right')}
              </div>
            </nav>

            <div className="flex items-center gap-2 shrink-0 relative ml-2 xl:ml-4">
              <button
                type="button"
                onClick={() => {
                  setTourIndex(null);
                  onOpenArcade();
                }}
                className="xl:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-white/20 hover:border-[#C86832] text-[#E89B6C] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Arcade</span>
              </button>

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

          {/* Navbar Price & Rating Filter Strip */}
          <div className="border-t border-white/10 bg-[#1A1310]/95">
            <div className="w-full pl-2.5 sm:pl-4 pr-3 sm:pr-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="inline-flex items-center gap-1.5 text-[#D89B72] font-medium whitespace-nowrap shrink-0">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Meal Budget:</span>
                </span>
                {(
                  [
                    { id: 'all', label: 'All Meals' },
                    { id: 'under100', label: 'Below ₹100' },
                    { id: 'under250', label: 'Below ₹250' },
                    { id: 'under500', label: 'Below ₹500' },
                  ] as const
                ).map((opt) => {
                  const active = priceFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangePriceFilter(opt.id)}
                      className={`px-3 py-1 rounded-full font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#C86832] text-white'
                          : 'bg-white/5 text-[#D8CEC2] hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 text-[#D89B72] font-medium whitespace-nowrap">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span>Rating:</span>
                </span>
                <select
                  value={ratingSort}
                  onChange={(e) => onChangeRatingSort(e.target.value as RatingSortOrder)}
                  aria-label="Sort meals by rating"
                  className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#FAF7F2] text-xs font-medium focus:outline-none focus:border-[#C86832] cursor-pointer"
                >
                  <option value="featured" className="bg-[#1C1410]">
                    Featured Order
                  </option>
                  <option value="highest" className="bg-[#1C1410]">
                    Highest to Lowest Rating
                  </option>
                  <option value="lowest" className="bg-[#1C1410]">
                    Lowest to Highest Rating
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right-Border Chatbot Icon Spanning Both Navbar Rows Close to Viewport Edge */}
        {chatbotSlot && (
          <div className="flex items-center justify-center shrink-0 pr-2 sm:pr-3 pl-2 border-l border-white/10 bg-[#150F0C]/95">
            {chatbotSlot}
          </div>
        )}
      </div>
    </header>
  );
}
