import { useState } from 'react';
import { CalendarDays, Check, Leaf, Star, Utensils } from 'lucide-react';
import type { TiffinVendor } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface TiffinDabbaSectionProps {
  vendors: TiffinVendor[];
  onBookSubscription: (payload: {
    vendor: TiffinVendor;
    cadence: 'Weekly' | 'Monthly';
    mealSlot: 'Lunch Only' | 'Dinner Only' | 'Lunch + Dinner';
    price: number;
  }) => void;
}

export function TiffinDabbaSection({
  vendors,
  onBookSubscription,
}: TiffinDabbaSectionProps) {
  const [selectedVendorId, setSelectedVendorId] = useState<string>(
    vendors[0]?.id ?? 'tif-annapurna'
  );
  const [cadence, setCadence] = useState<'Weekly' | 'Monthly'>('Weekly');
  const [mealSlot, setMealSlot] = useState<'Lunch Only' | 'Dinner Only' | 'Lunch + Dinner'>(
    'Lunch + Dinner'
  );

  const selectedVendor = vendors.find((v) => v.id === selectedVendorId) ?? vendors[0];

  const computePrice = (v: TiffinVendor) => {
    if (cadence === 'Weekly') {
      return mealSlot === 'Lunch + Dinner'
        ? v.weeklyBothPrice
        : v.weeklyLunchOrDinnerPrice;
    }
    return mealSlot === 'Lunch + Dinner'
      ? v.monthlyBothPrice
      : v.monthlyLunchOrDinnerPrice;
  };

  return (
    <section id="tiffin" className="bg-[#F2ECE3] text-[#1A1310] py-20 border-t border-black/5">
      <div className="max-w-[1240px] mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#8E532E] font-medium mb-2">
              03B. Local Tiffin Walas &amp; Dabba Walas
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1310]"
              style={{ textWrap: 'balance' }}
            >
              Everyday Homemade Tiffins — 7-Day Lunch &amp; Dinner Plans
            </h2>
            <p className="text-sm sm:text-base text-[#594E45] max-w-2xl mt-2">
              Simple, wholesome ghar-ka-khana—dal, chawal, roti, seasonal sabji, and light khichdi
              so you never have to hunt for daily meals. Book once weekly or monthly and skip daily
              re-ordering.
            </p>
          </div>
        </div>

        {/* Vendor Selector Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {vendors.map((vendor) => {
            const active = vendor.id === selectedVendor?.id;
            return (
              <button
                key={vendor.id}
                type="button"
                onClick={() => setSelectedVendorId(vendor.id)}
                className={`text-left p-4 rounded-2xl border transition-all flex gap-4 items-center cursor-pointer ${
                  active
                    ? 'bg-[#1C1410] text-[#FAF7F2] border-[#1C1410] shadow-md'
                    : 'bg-[#FAF7F2] text-[#1A1310] border-black/10 hover:border-[#C86832]'
                }`}
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                  <DishImage
                    src={vendor.imageUrl}
                    alt={vendor.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={active ? 'text-[#D89B72]' : 'text-[#8E532E]'}>
                      {vendor.area.split('·')[0]}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold">
                      <Star className="w-3 h-3 fill-[#C86832] text-[#C86832]" />
                      {vendor.rating}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold truncate">{vendor.name}</h3>
                  <p
                    className={`text-xs truncate ${
                      active ? 'text-[#D8CEC2]' : 'text-[#594E45]'
                    }`}
                  >
                    {vendor.vegDaysLabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* 7-Day Homemade Menu + Subscription Configurator */}
        {selectedVendor && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: 7-Day Full Lunch & Dinner Menu Table */}
            <div className="lg:col-span-8 bg-[#FAF7F2] rounded-3xl border border-black/10 overflow-hidden shadow-sm">
              <div className="px-6 py-4 bg-[#EFE8DD] border-b border-black/8 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#1A1310]">
                    {selectedVendor.name} · Weekly Ghar-Ka-Khana Roster
                  </h3>
                  <p className="text-xs text-[#594E45] mt-0.5">{selectedVendor.tagline}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E6B40]">
                  <Leaf className="w-3.5 h-3.5" />
                  <span>{selectedVendor.vegDaysLabel}</span>
                </span>
              </div>

              <div className="divide-y divide-black/8">
                {selectedVendor.weeklyMenu.map((row) => (
                  <div
                    key={row.day}
                    className="px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
                  >
                    <div className="md:col-span-3">
                      <p className="font-display text-base font-semibold text-[#1A1310]">
                        {row.day}
                      </p>
                      {row.isVegOnly && (
                        <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2E6B40] mt-0.5">
                          <Leaf className="w-3 h-3" />
                          <span>{row.vegNote || 'Pure Veg'}</span>
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="bg-[#F2ECE3] rounded-xl p-3">
                        <p className="font-semibold text-[#8E532E] uppercase tracking-wider text-[10px] mb-1">
                          Lunch (12:30 PM – 1:45 PM)
                        </p>
                        <p className="text-[#1A1310] leading-relaxed">{row.lunch}</p>
                      </div>
                      <div className="bg-[#F2ECE3] rounded-xl p-3">
                        <p className="font-semibold text-[#8E532E] uppercase tracking-wider text-[10px] mb-1">
                          Dinner (7:45 PM – 9:00 PM)
                        </p>
                        <p className="text-[#1A1310] leading-relaxed">{row.dinner}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Weekly / Monthly Subscription Booking Box */}
            <div className="lg:col-span-4 bg-[#1C1410] text-[#FAF7F2] rounded-3xl p-6 space-y-5 sticky top-24">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.16em] text-[#D89B72] inline-flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5" />
                  <span>Auto-Scheduled Dabba Plan</span>
                </p>
                <h3 className="font-display text-2xl font-semibold">{selectedVendor.name}</h3>
              </div>

              {/* Cadence Toggle: Weekly vs Monthly */}
              <div>
                <p className="text-xs text-[#D8CEC2] mb-2">Subscription Duration</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['Weekly', 'Monthly'] as const).map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setCadence(plan)}
                      className={`py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        cadence === plan
                          ? 'bg-[#C86832] text-white'
                          : 'bg-white/10 text-[#D8CEC2] hover:bg-white/15'
                      }`}
                    >
                      {plan === 'Weekly' ? 'Weekly (7 Days)' : 'Monthly (30 Days)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Meal Slot Toggle */}
              <div>
                <p className="text-xs text-[#D8CEC2] mb-2">Daily Meals Included</p>
                <div className="space-y-2">
                  {(['Lunch Only', 'Dinner Only', 'Lunch + Dinner'] as const).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setMealSlot(slot)}
                      className={`w-full px-4 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        mealSlot === slot
                          ? 'bg-[#FAF7F2] text-[#1A1310]'
                          : 'bg-white/10 text-[#D8CEC2] hover:bg-white/15'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Utensils className="w-3.5 h-3.5 text-[#C86832]" />
                        <span>{slot}</span>
                      </span>
                      {mealSlot === slot && <Check className="w-3.5 h-3.5 text-[#C86832]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#271D18] rounded-2xl p-4 space-y-2 text-xs text-[#D8CEC2]">
                <div className="flex justify-between">
                  <span>Pure Veg Days</span>
                  <span className="text-[#FAF7F2] font-medium">Mon &amp; Thu guaranteed</span>
                </div>
                <div className="flex justify-between">
                  <span>Daily Re-ordering Needed</span>
                  <span className="text-[#FAF7F2] font-medium">Zero (Auto-delivered)</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-[#FAF7F2]">Plan Total</span>
                  <span className="font-mono-tabular text-2xl font-bold text-[#FAF7F2]">
                    ₹{computePrice(selectedVendor)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onBookSubscription({
                    vendor: selectedVendor,
                    cadence,
                    mealSlot,
                    price: computePrice(selectedVendor),
                  })
                }
                className="w-full py-3.5 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Book {cadence} Tiffin · ₹{computePrice(selectedVendor)}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
