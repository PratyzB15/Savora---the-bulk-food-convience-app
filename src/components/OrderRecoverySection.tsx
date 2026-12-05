'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { OrderRecoveryScenario, RecoveryAlternative } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface OrderRecoverySectionProps {
  scenarios: OrderRecoveryScenario[];
  onApproveRecovery: (scenario: OrderRecoveryScenario, alternative: RecoveryAlternative) => void;
}

const RECOVERY_STEPS = [
  '1. Reason Identified',
  '2. Nearby Kitchen Scan',
  '3. Price, ETA & Portion',
  '4. Ranked Alternatives',
  '5. One-Tap Approval',
  '6. Auto-Adjusted Payment',
];

export function OrderRecoverySection({
  scenarios,
  onApproveRecovery,
}: OrderRecoverySectionProps) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [selectedAltId, setSelectedAltId] = useState<string>('');
  const [approvedByScenario, setApprovedByScenario] = useState<Record<string, string>>({});

  const activeScenario = scenarios[scenarioIdx] || scenarios[0];

  useEffect(() => {
    if (!activeScenario) return;
    setSelectedAltId(activeScenario.alternatives[0]?.id || '');
  }, [activeScenario]);

  if (!activeScenario) return null;

  const selectedAlt =
    activeScenario.alternatives.find((a) => a.id === selectedAltId) ||
    activeScenario.alternatives[0];

  const approvedAltId = approvedByScenario[activeScenario.id];
  const isApproved = Boolean(approvedAltId);
  const activeStep = isApproved ? 6 : 4;

  const handleApprove = () => {
    if (!selectedAlt) return;
    setApprovedByScenario((prev) => ({ ...prev, [activeScenario.id]: selectedAlt.id }));
    onApproveRecovery(activeScenario, selectedAlt);
  };

  return (
    <section
      id="recovery"
      className="bg-[#FAF7F2] text-[#1A1310] py-20 border-t border-black/5"
    >
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
          <div>
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#8E532E] font-medium mb-2">
              <ShieldCheck className="w-4 h-4 text-[#C86832]" />
              <span>Automatic Cancellation Shield · Zero Restart</span>
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1310]"
              style={{ textWrap: 'balance' }}
            >
              Automatic Order-Recovery Engine
            </h2>
            <p className="text-sm sm:text-base text-[#594E45] max-w-2xl mt-2">
              Placed dinner at {activeScenario.originalOrderTime} and the restaurant cancelled{' '}
              {activeScenario.cancelledAfterMinutes} minutes later? Savora pinpoints the issue,
              compares nearby equivalent kitchens by price, ETA, and portion, and adjusts your
              original payment with one tap.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {scenarios.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenarioIdx(idx)}
                className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  idx === scenarioIdx
                    ? 'bg-[#1C1410] text-[#FAF7F2]'
                    : 'bg-[#EFE8DD] text-[#594E45] hover:bg-[#E4DACB]'
                }`}
              >
                {sc.originalOrderTime} · {sc.originalRestaurant}
              </button>
            ))}
          </div>
        </div>

        {/* 6-Step Automatic Recovery Engine Tracker */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-8">
          {RECOVERY_STEPS.map((label, idx) => {
            const stepNum = idx + 1;
            const completed = stepNum <= activeStep;
            return (
              <div
                key={label}
                className={`rounded-xl px-3 py-2.5 text-xs font-medium border transition-colors ${
                  completed
                    ? 'bg-[#1C1410] text-[#FAF7F2] border-[#1C1410]'
                    : 'bg-[#F2ECE3] text-[#7A6F64] border-black/10'
                }`}
              >
                <span className="font-mono-tabular block text-[11px] text-[#E89B6C] mb-0.5">
                  {completed ? 'Active' : 'Next'}
                </span>
                <span>{label}</span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left: Cancelled Original Order Diagnosis (Step 1) */}
          <div className="lg:col-span-5 bg-[#1C1410] text-[#FAF7F2] rounded-3xl p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E89B6C]">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Step 1 · Cancelled After {activeScenario.cancelledAfterMinutes} Min</span>
                </p>
                <h3 className="font-display text-xl font-semibold mt-1">
                  {activeScenario.originalDish}
                </h3>
                <p className="text-xs text-[#B5A99B] mt-0.5">
                  {activeScenario.originalRestaurant} · Ordered at {activeScenario.originalOrderTime}
                </p>
              </div>
              <span className="font-mono-tabular text-sm font-semibold text-[#FAF7F2] shrink-0">
                ₹{activeScenario.originalAmountPaid}
              </span>
            </div>

            <div className="rounded-2xl bg-[#150F0C] border border-[#E89B6C]/30 p-4 space-y-2">
              <p className="text-[11px] uppercase tracking-wider text-[#D89B72] font-semibold">
                Identified Cancellation Reason
              </p>
              <p className="text-xs sm:text-sm text-[#FAF7F2] leading-relaxed">
                {activeScenario.cancellationReason}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-white/5 p-3.5 border border-white/10">
                <p className="text-[#9E9185]">Original Portion</p>
                <p className="font-medium text-[#FAF7F2] mt-1">{activeScenario.originalPortion}</p>
              </div>
              <div className="rounded-2xl bg-white/5 p-3.5 border border-white/10">
                <p className="text-[#9E9185]">Original Payment Held</p>
                <p className="font-medium text-[#FAF7F2] mt-1">
                  {activeScenario.paymentMethodLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#D8CEC2] pt-1">
              <RefreshCw className="w-4 h-4 text-[#E89B6C] shrink-0" />
              <span>
                No refund wait or new checkout — Savora keeps your payment authorized and swaps the
                kitchen instantly.
              </span>
            </div>
          </div>

          {/* Right: Side-by-Side Comparison + Approve + Payment Adjustment (Steps 2–6) */}
          <div className="lg:col-span-7 bg-[#F2ECE3] rounded-3xl p-6 sm:p-7 border border-black/10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#8E532E] font-semibold">
                  Steps 2–4 · Nearby Equivalent Kitchens Compared
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#1A1310] mt-0.5">
                  Choose Your Instant Replacement
                </h3>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#C86832]">
                {activeScenario.alternatives.length} Open Kitchens Ready Now
              </span>
            </div>

            <div className="space-y-3">
              {activeScenario.alternatives.map((alt) => {
                const selected = alt.id === selectedAlt?.id;
                const priceDiff = alt.price - activeScenario.originalAmountPaid;
                const diffLabel =
                  priceDiff < 0
                    ? `Save ₹${Math.abs(priceDiff)} (Auto-Refund)`
                    : priceDiff === 0
                      ? '₹0 Extra (Exact Match)'
                      : `+₹${priceDiff} Covered by Recovery Shield`;

                return (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => setSelectedAltId(alt.id)}
                    className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      selected
                        ? 'bg-[#1C1410] text-[#FAF7F2] border-[#1C1410] shadow-lg'
                        : 'bg-white text-[#1A1310] border-black/10 hover:border-[#C86832]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                        <DishImage
                          src={alt.imageUrl}
                          alt={alt.dishName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#C86832]">{alt.restaurant}</span>
                          <span className={selected ? 'text-[#9E9185]' : 'text-[#7A6F64]'}>
                            · {alt.distanceKm} km · {alt.matchScore}% Match
                          </span>
                        </div>
                        <p className="font-display text-base font-semibold leading-snug mt-0.5">
                          {alt.dishName}
                        </p>
                        <div
                          className={`flex flex-wrap items-center gap-3 text-[11px] font-mono-tabular mt-1.5 ${
                            selected ? 'text-[#D8CEC2]' : 'text-[#594E45]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#E89B6C]" />
                            {alt.etaMinutes} min ETA
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Scale className="w-3 h-3 text-[#E89B6C]" />
                            {alt.portionLabel}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <p className="font-mono-tabular text-lg font-semibold">₹{alt.price}</p>
                      <p
                        className={`text-[11px] font-mono-tabular ${
                          selected ? 'text-[#E89B6C]' : 'text-[#8E532E]'
                        }`}
                      >
                        {diffLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedAlt && (
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-black/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#594E45]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#1A1310]">
                    <CreditCard className="w-4 h-4 text-[#C86832]" />
                    <span>
                      Step 5–6 Adjustment: {activeScenario.paymentMethodLabel} →{' '}
                      <strong className="font-mono-tabular">₹{selectedAlt.price}</strong>
                    </span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#8E532E]">
                    {selectedAlt.price <= activeScenario.originalAmountPaid
                      ? `Instant ₹${activeScenario.originalAmountPaid - selectedAlt.price} Balance Credited`
                      : `₹${selectedAlt.price - activeScenario.originalAmountPaid} Surge Covered Free`}
                  </span>
                </div>

                {isApproved && approvedAltId === selectedAlt.id ? (
                  <div className="rounded-xl bg-[#1C1410] text-[#FAF7F2] p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[#E89B6C] shrink-0" />
                      <div>
                        <p className="font-semibold">
                          Replacement Confirmed &amp; Payment Adjusted Automatically!
                        </p>
                        <p className="text-xs text-[#D8CEC2] mt-0.5">
                          {selectedAlt.restaurant} is preparing {selectedAlt.dishName} · ETA{' '}
                          {selectedAlt.etaMinutes} min · Added to your Order Bag.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleApprove}
                    className="w-full py-3.5 px-5 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      Approve {selectedAlt.restaurant} &amp; Adjust Original Payment
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
