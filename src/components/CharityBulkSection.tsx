import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  HeartHandshake,
  Minus,
  Plus,
  Sparkles,
  Star,
} from 'lucide-react';
import type { NgoKitchenOption, NgoPartner } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface CharityBulkSectionProps {
  partners: NgoPartner[];
  unlockedDiscountPct: number;
  onSponsorBulk: (
    ngo: NgoPartner,
    kitchen: NgoKitchenOption,
    mealCount: number
  ) => Promise<void>;
}

const MEAL_TIERS = [25, 50, 100, 200];

export function CharityBulkSection({
  partners,
  unlockedDiscountPct,
  onSponsorBulk,
}: CharityBulkSectionProps) {
  const [selectedNgoId, setSelectedNgoId] = useState<string>(partners[0]?.id ?? 'ngo-asha');
  const [selectedKitchenId, setSelectedKitchenId] = useState<string>(
    partners[0]?.kitchens?.[0]?.id ?? 'k-nizam'
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mealCount, setMealCount] = useState<number>(50);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationNote, setConfirmationNote] = useState('');

  const selectedPartner = partners.find((p) => p.id === selectedNgoId) ?? partners[0];
  const kitchens = selectedPartner?.kitchens ?? [];
  const selectedKitchen =
    kitchens.find((k) => k.id === selectedKitchenId) ?? kitchens[0];

  useEffect(() => {
    if (selectedPartner && selectedPartner.kitchens.length > 0) {
      const exists = selectedPartner.kitchens.some((k) => k.id === selectedKitchenId);
      if (!exists) {
        setSelectedKitchenId(selectedPartner.kitchens[0].id);
      }
    }
  }, [selectedPartner, selectedKitchenId]);

  const effectiveSubsidizedRate =
    selectedKitchen?.subsidizedRatePerMeal ?? selectedPartner?.subsidizedRatePerMeal ?? 42;
  const effectiveStandardValue =
    selectedKitchen?.standardMealValue ?? selectedPartner?.standardMealValue ?? 135;

  const handleSponsor = async () => {
    if (!selectedPartner || !selectedKitchen) return;
    const safeCount = Math.max(1, mealCount || 1);
    setSubmitting(true);
    setConfirmationNote('');
    try {
      await onSponsorBulk(selectedPartner, selectedKitchen, safeCount);
      setConfirmationNote(
        `${safeCount} subsidized meals from ${selectedKitchen.name} dispatched to ${selectedPartner.name}. Your ${selectedPartner.consumerDiscountPct}% personal order discount is now active.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="charity" className="bg-[#FAF7F2] text-[#1A1310] py-20 border-t border-black/5">
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Editorial + NGO Cards */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#8E532E] font-medium mb-2">
                03. Subsidized Bulk Charity Drive
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1310]"
                style={{ textWrap: 'balance' }}
              >
                Bulk Meals for NGOs &amp; Orphanages — Plus Direct Discounts for You
              </h2>
              <p className="text-sm sm:text-base text-[#594E45] mt-3 leading-relaxed max-w-2xl">
                Partner restaurants cook high-volume batches at 60–68% subsidized rates for verified
                orphanages and shelter kitchens. Choose any partner restaurant and meal count to
                unlock a direct discount on your own Savora orders.
              </p>
            </div>

            <div className="space-y-4">
              {partners.map((partner) => {
                const active = partner.id === selectedPartner?.id;
                const progress = Math.min(
                  100,
                  Math.round((partner.mealsFundedToday / partner.mealsNeededToday) * 100)
                );

                return (
                  <button
                    key={partner.id}
                    type="button"
                    onClick={() => {
                      setSelectedNgoId(partner.id);
                      if (partner.kitchens[0]) {
                        setSelectedKitchenId(partner.kitchens[0].id);
                      }
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer ${
                      active
                        ? 'bg-[#1C1410] text-[#FAF7F2] border-[#1C1410] shadow-md'
                        : 'bg-[#F2ECE3] text-[#1A1310] border-black/8 hover:border-[#C86832]/50'
                    }`}
                  >
                    <div className="w-full sm:w-24 h-24 rounded-xl overflow-hidden shrink-0">
                      <DishImage
                        src={partner.imageUrl}
                        alt={partner.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`text-xs ${active ? 'text-[#D89B72]' : 'text-[#8E532E]'}`}>
                          {partner.type} · {partner.location}
                        </span>
                        <span
                          className={`text-xs font-mono-tabular font-semibold ${
                            active ? 'text-[#E89B6C]' : 'text-[#8E532E]'
                          }`}
                        >
                          Unlocks {partner.consumerDiscountPct}% consumer discount
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-semibold truncate">
                        {partner.name}
                      </h3>

                      <div className="flex items-center justify-between text-xs">
                        <span className={active ? 'text-[#D8CEC2]' : 'text-[#594E45]'}>
                          {partner.kitchens.length} partner kitchens · from ₹
                          {Math.min(...partner.kitchens.map((k) => k.subsidizedRatePerMeal))}/meal
                        </span>
                        <span className="font-mono-tabular">
                          {partner.mealsFundedToday}/{partner.mealsNeededToday} meals
                        </span>
                      </div>

                      <div
                        className={`w-full h-1.5 rounded-full overflow-hidden ${
                          active ? 'bg-white/15' : 'bg-black/10'
                        }`}
                      >
                        <div
                          className="h-full bg-[#C86832] rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Subsidized Bulk Order Configurator */}
          <div className="lg:col-span-5 bg-[#1C1410] text-[#FAF7F2] rounded-3xl p-7 flex flex-col justify-between gap-6">
            {selectedPartner && (
              <>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#D89B72]">
                    <span className="inline-flex items-center gap-1.5">
                      <HeartHandshake className="w-4 h-4" />
                      <span>Subsidized Bulk Tray Order</span>
                    </span>
                    <span className="font-mono-tabular">
                      {selectedPartner.residentsCount} residents
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-[#FAF7F2]">
                    {selectedPartner.name}
                  </h3>

                  {/* Choose Restaurant Dropdown (6 kitchens with star rating + actual & discounted rate) */}
                  <div className="relative">
                    <label className="block text-xs font-medium text-[#D8CEC2] mb-2">
                      Choose Partner Restaurant ({kitchens.length} available)
                    </label>
                    <button
                      type="button"
                      onClick={() => setDropdownOpen((o) => !o)}
                      aria-expanded={dropdownOpen}
                      className="w-full px-4 py-3 rounded-xl bg-[#271D18] border border-white/15 hover:border-[#C86832] text-left flex items-center justify-between gap-3 cursor-pointer"
                    >
                      {selectedKitchen ? (
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#FAF7F2] truncate">
                              {selectedKitchen.name}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-mono-tabular text-[#E89B6C] shrink-0">
                              <Star className="w-3 h-3 fill-[#E89B6C]" />
                              {selectedKitchen.rating.toFixed(1)}
                            </span>
                          </div>
                          <p className="text-xs text-[#B5A99B] mt-0.5 font-mono-tabular">
                            ₹{selectedKitchen.subsidizedRatePerMeal}/meal{' '}
                            <span className="line-through text-[#7F7266] ml-1">
                              ₹{selectedKitchen.standardMealValue}
                            </span>{' '}
                            <span className="font-sans text-[#B5A99B] ml-1">
                              · {selectedKitchen.specialty}
                            </span>
                          </p>
                        </div>
                      ) : null}
                      <ChevronDown
                        className={`w-4 h-4 text-[#D8CEC2] shrink-0 transition-transform ${
                          dropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {dropdownOpen && (
                      <div className="absolute left-0 right-0 mt-2 z-30 bg-[#271D18] border border-white/15 rounded-2xl shadow-2xl overflow-hidden max-h-72 overflow-y-auto">
                        {kitchens.map((kitchen) => {
                          const isSelected = kitchen.id === selectedKitchen?.id;
                          return (
                            <button
                              key={kitchen.id}
                              type="button"
                              onClick={() => {
                                setSelectedKitchenId(kitchen.id);
                                setDropdownOpen(false);
                              }}
                              className={`w-full px-4 py-3 text-left border-b border-white/8 last:border-0 transition-colors cursor-pointer ${
                                isSelected ? 'bg-[#C86832]/25' : 'hover:bg-white/8'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-[#FAF7F2]">
                                  {kitchen.name}
                                </span>
                                <span className="inline-flex items-center gap-1 text-xs font-mono-tabular text-[#E89B6C]">
                                  <Star className="w-3 h-3 fill-[#E89B6C]" />
                                  {kitchen.rating.toFixed(1)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs mt-1">
                                <span className="text-[#B5A99B] truncate pr-2">
                                  {kitchen.specialty}
                                </span>
                                <span className="font-mono-tabular shrink-0 text-[#FAF7F2]">
                                  ₹{kitchen.subsidizedRatePerMeal}/meal{' '}
                                  <span className="line-through text-[#8B7D71]">
                                    ₹{kitchen.standardMealValue}
                                  </span>
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Meal Quantity Preset Blocks + Custom Input with - and + */}
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-[#D8CEC2]">
                      Select Bulk Meal Quantity
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {MEAL_TIERS.map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setMealCount(tier)}
                          className={`py-2.5 rounded-xl font-mono-tabular text-sm font-medium transition-colors cursor-pointer ${
                            mealCount === tier
                              ? 'bg-[#C86832] text-white'
                              : 'bg-white/10 text-[#D8CEC2] hover:bg-white/15'
                          }`}
                        >
                          {tier}
                        </button>
                      ))}
                    </div>

                    {/* Custom Quantity Input with Minus & Plus */}
                    <div className="flex items-center justify-between gap-3 bg-[#271D18] rounded-xl px-3.5 py-2.5 border border-white/10">
                      <label
                        htmlFor="charity-custom-qty"
                        className="text-xs font-medium text-[#D8CEC2]"
                      >
                        Custom Meals
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setMealCount((prev) => Math.max(1, prev - 5))}
                          aria-label="Decrease custom meal quantity"
                          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#C86832] text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          id="charity-custom-qty"
                          type="number"
                          min={1}
                          value={mealCount}
                          onChange={(e) =>
                            setMealCount(Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-20 text-center py-1.5 rounded-lg bg-[#150F0C] border border-white/15 text-sm font-mono-tabular text-[#FAF7F2] focus:outline-none focus:border-[#C86832]"
                        />
                        <button
                          type="button"
                          onClick={() => setMealCount((prev) => prev + 5)}
                          aria-label="Increase custom meal quantity"
                          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#C86832] text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Actual vs Subsidized Rate Box */}
                  <div className="bg-[#271D18] rounded-2xl p-4 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between text-[#D8CEC2]">
                      <span>Actual Kitchen Price ({mealCount} meals)</span>
                      <span className="font-mono-tabular line-through">
                        ₹{mealCount * effectiveStandardValue}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#FAF7F2] font-semibold">
                      <span>Discounted NGO Bulk Rate</span>
                      <span className="font-mono-tabular text-xl">
                        ₹{mealCount * effectiveSubsidizedRate}
                      </span>
                    </div>
                    <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs text-[#E89B6C]">
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Direct Personal Reward</span>
                      </span>
                      <span className="font-semibold">
                        {selectedPartner.consumerDiscountPct}% Off Your Order Bag
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {unlockedDiscountPct > 0 && (
                    <div className="flex items-center gap-2 text-xs text-[#E5B89B] bg-white/5 rounded-xl px-3.5 py-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#C86832] shrink-0" />
                      <span>
                        Active Perk: {unlockedDiscountPct}% charity supporter discount is applied in
                        your Order Bag.
                      </span>
                    </div>
                  )}

                  {confirmationNote && (
                    <p className="text-xs text-[#E89B6C] leading-relaxed">{confirmationNote}</p>
                  )}

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSponsor}
                    className="w-full py-3.5 px-6 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {submitting
                      ? 'Dispatching Bulk Order...'
                      : `Sponsor ${mealCount} Meals (₹${
                          mealCount * effectiveSubsidizedRate
                        }) & Unlock ${selectedPartner.consumerDiscountPct}% Off`}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
