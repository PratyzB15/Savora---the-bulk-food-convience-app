'use client';

import { useMemo, useState } from 'react';
import { Calendar, Plus, Sparkles, Star } from 'lucide-react';
import type { FestivalCollection, FestivalDish } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface FestivalSpecialsSectionProps {
  collections: FestivalCollection[];
  activeFestivalId?: string | null;
  isFirstBelowHero?: boolean;
  onAddFestivalDish: (
    dish: FestivalDish,
    discountPct: number,
    festivalName: string,
    quantity: number
  ) => void;
}

type SeasonQuarter = 'all' | 'jan-mar' | 'apr-jul' | 'aug-oct' | 'nov-dec';

function getTodayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCircularOffsetFromToday(col: FestivalCollection): number {
  const now = new Date();
  const todayMonth = now.getMonth() + 1;
  const todayDay = now.getDate();
  const todayKey = todayMonth * 100 + todayDay;

  let minOffset = Number.POSITIVE_INFINITY;
  for (const dt of col.calendarDates) {
    const month = Number(dt.slice(5, 7));
    const day = Number(dt.slice(8, 10));
    const md = month * 100 + day;
    const offset = md >= todayKey ? md - todayKey : 1200 + md - todayKey;
    if (offset < minOffset) {
      minOffset = offset;
    }
  }
  return minOffset;
}

function matchesQuarter(col: FestivalCollection, quarter: SeasonQuarter): boolean {
  if (quarter === 'all') return true;
  return col.calendarDates.some((d) => {
    const month = Number(d.slice(5, 7));
    if (quarter === 'jan-mar') return month >= 1 && month <= 3;
    if (quarter === 'apr-jul') return month >= 4 && month <= 7;
    if (quarter === 'aug-oct') return month >= 8 && month <= 10;
    return month >= 11 && month <= 12;
  });
}

export function FestivalSpecialsSection({
  collections,
  activeFestivalId,
  isFirstBelowHero = false,
  onAddFestivalDish,
}: FestivalSpecialsSectionProps) {
  const todayIso = useMemo(() => getTodayIsoLocal(), []);

  // Dynamically sort festival buttons starting from today's month & date (e.g. Dec first -> Jan -> Feb -> ...)
  const dynamicOrderedCollections = useMemo(() => {
    return [...collections].sort(
      (a, b) => getCircularOffsetFromToday(a) - getCircularOffsetFromToday(b)
    );
  }, [collections]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [quarterFilter, setQuarterFilter] = useState<SeasonQuarter>('all');
  const [qtyByDish, setQtyByDish] = useState<Record<string, number>>({});

  const visibleCollections = useMemo(
    () => dynamicOrderedCollections.filter((c) => matchesQuarter(c, quarterFilter)),
    [dynamicOrderedCollections, quarterFilter]
  );

  const activeCollection = useMemo(() => {
    if (dynamicOrderedCollections.length === 0) return null;
    if (selectedId) {
      return (
        dynamicOrderedCollections.find((c) => c.id === selectedId) ||
        visibleCollections[0] ||
        dynamicOrderedCollections[0]
      );
    }
    if (activeFestivalId) {
      return (
        dynamicOrderedCollections.find((c) => c.id === activeFestivalId) ||
        dynamicOrderedCollections[0]
      );
    }
    return visibleCollections[0] || dynamicOrderedCollections[0];
  }, [dynamicOrderedCollections, visibleCollections, selectedId, activeFestivalId]);

  if (!activeCollection) return null;

  const isFestiveDateToday = activeCollection.calendarDates.includes(todayIso);
  const nextUpcoming = dynamicOrderedCollections[0];

  const getQty = (dishId: string) => qtyByDish[dishId] ?? 1;
  const setQty = (dishId: string, next: number) =>
    setQtyByDish((prev) => ({ ...prev, [dishId]: Math.max(1, Math.min(12, next)) }));

  return (
    <section
      id="festivals"
      className={
        isFirstBelowHero
          ? 'relative -mt-8 rounded-t-[2.5rem] bg-[#FAF7F2] text-[#1A1310] pt-14 pb-16 border-t border-white/10'
          : 'bg-[#FAF7F2] text-[#1A1310] py-20 border-t border-black/5'
      }
    >
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#8E532E] font-medium mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#C86832]" />
              <span>
                Indian Calendar ({collections.length} Festivals) ·{' '}
                {isFestiveDateToday
                  ? 'Live Festival Day Today!'
                  : `Sorted Upcoming From Today: ${nextUpcoming?.festivalName} (${nextUpcoming?.displayDateLabel})`}
              </span>
            </div>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1310]"
              style={{ textWrap: 'balance' }}
            >
              {activeCollection.festivalName} Traditional Kitchens
            </h2>
            <p className="text-sm sm:text-base text-[#594E45] max-w-2xl mt-2">
              {activeCollection.greetingLine}
            </p>
            <p className="text-xs text-[#7A6F64] mt-2">
              <strong className="text-[#1A1310]">Traditional Foods:</strong>{' '}
              {activeCollection.traditionalFoodsList.join(' · ')}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1C1410] text-[#FAF7F2] text-xs font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#E89B6C]" />
              <span className="font-mono-tabular">
                Order 1 = Original Price · Order 3 or 4 = Discounted Festive Price ({activeCollection.festiveDiscountPct}% Off)
              </span>
            </div>
            <p className="text-xs text-[#6B5E53] font-mono-tabular">
              Indian Calendar Date: {activeCollection.displayDateLabel}
            </p>
          </div>
        </div>

        {/* Month / Season Filter Buttons (Kept Same) */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {(
            [
              { id: 'all', label: `All ${collections.length} Festivals` },
              { id: 'jan-mar', label: 'Jan – Mar (Lohri to Ram Navami)' },
              { id: 'apr-jul', label: 'Apr – Jul (Baisakhi to Guru Purnima)' },
              { id: 'aug-oct', label: 'Aug – Oct (Teej to Karwa Chauth)' },
              { id: 'nov-dec', label: 'Nov – Dec (Diwali to New Year)' },
            ] as const
          ).map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                setQuarterFilter(q.id);
                const firstInQuarter = dynamicOrderedCollections.find((c) => matchesQuarter(c, q.id));
                if (firstInQuarter) setSelectedId(firstInQuarter.id);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                quarterFilter === q.id
                  ? 'bg-[#C86832] text-white'
                  : 'bg-[#F2ECE3] text-[#594E45] hover:bg-[#E4DACB]'
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>

        {/* Dynamic Date-Ordered Festival Buttons (Starts With Current Month First, Wrapping Chronologically) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8">
          {visibleCollections.map((col) => {
            const active = col.id === activeCollection.id;
            const liveToday = col.calendarDates.includes(todayIso);
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => setSelectedId(col.id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'bg-[#1C1410] text-[#FAF7F2]'
                    : 'bg-[#EFE8DD] text-[#594E45] hover:bg-[#E4DACB] hover:text-[#1A1310]'
                }`}
              >
                <span>{col.festivalName}</span>
                <span className="font-mono-tabular text-[11px] opacity-75">
                  {liveToday ? '· LIVE TODAY' : `· ${col.displayDateLabel.replace(', 2026', '')}`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Traditional Dishes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeCollection.dishes.map((dish) => {
            const qty = getQty(dish.id);
            const qualifiesForPackDiscount = qty >= 3;
            const effectiveUnitPrice = qualifiesForPackDiscount
              ? dish.festivePrice
              : dish.regularPrice;
            const lineTotal = effectiveUnitPrice * qty;

            return (
              <article
                key={dish.id}
                className="bg-[#1C1410] text-[#FAF7F2] rounded-2xl overflow-hidden shadow-sm hover:-translate-y-0.5 transition-transform duration-200 flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <DishImage
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C1410] via-transparent to-black/25" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#E8DDD0]">
                    <span>{dish.regionTag}</span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular text-[#E89B6C]">
                      <Star className="w-3 h-3 fill-[#E89B6C] text-[#E89B6C]" />
                      {dish.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#D89B72] mb-1">
                      {dish.vendor} · {dish.dietaryTag}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#FAF7F2] leading-snug mb-1.5">
                      {dish.name}
                    </h3>
                    <p className="text-xs text-[#B5A99B] leading-relaxed line-clamp-2">
                      {dish.description}
                    </p>
                  </div>

                  {/* Quantity Selector: 1 (Original) vs 3 or 4 (Discounted Festive Pack) */}
                  <div className="space-y-3 pt-3 border-t border-white/10">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#D8CEC2]">Select Pack Qty:</span>
                      <div className="flex items-center gap-1.5 font-mono-tabular">
                        {[1, 2, 3, 4].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setQty(dish.id, n)}
                            className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                              qty === n
                                ? n >= 3
                                  ? 'bg-[#C86832] text-white'
                                  : 'bg-[#FAF7F2] text-[#1A1310]'
                                : 'bg-white/10 text-[#D8CEC2] hover:bg-white/20'
                            }`}
                          >
                            {n}
                            {n >= 3 ? ' Off' : ''}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2 font-mono-tabular">
                          <span className="text-lg font-semibold text-[#FAF7F2]">
                            ₹{effectiveUnitPrice}
                          </span>
                          {qualifiesForPackDiscount && (
                            <span className="text-xs text-[#9E9185] line-through">
                              ₹{dish.regularPrice}
                            </span>
                          )}
                          <span className="text-xs text-[#D8CEC2]">× {qty} = ₹{lineTotal}</span>
                        </div>
                        <p className="text-[11px] text-[#E89B6C]">
                          {qualifiesForPackDiscount
                            ? `${qty}x Festive Pack Discount Active (Saved ₹${(dish.regularPrice - dish.festivePrice) * qty})`
                            : `Original Price · Select 3 or 4 for ₹${dish.festivePrice}/each`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onAddFestivalDish(
                            dish,
                            qualifiesForPackDiscount ? activeCollection.festiveDiscountPct : 0,
                            activeCollection.festivalName,
                            qty
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add {qty}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
