import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Flame,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import type { AllergenAlternative, CrowdDropItem } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface DishDetailModalProps {
  dish: CrowdDropItem | null;
  onClose: () => void;
  onAddToOrder: (
    dish: CrowdDropItem,
    quantity: number,
    alternatives?: AllergenAlternative[]
  ) => void;
  onJoinCraving: (dishId: string) => void;
}

export function DishDetailModal({
  dish,
  onClose,
  onAddToOrder,
  onJoinCraving,
}: DishDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedAltIds, setSelectedAltIds] = useState<string[]>([]);

  useEffect(() => {
    setQuantity(1);
    setSelectedAltIds([]);
  }, [dish?.id]);

  if (!dish) return null;

  const isUnlocked = dish.currentCount >= dish.targetCount;
  const effectivePrice = dish.dropPrice;
  const remainingNeeded = Math.max(0, dish.targetCount - dish.currentCount);
  const progressPct = Math.min(100, Math.round((dish.currentCount / dish.targetCount) * 100));

  const allergens = dish.allergens ?? [];
  const alternatives = dish.allergenAlternatives ?? [];
  const selectedAlternatives = alternatives.filter((alt) => selectedAltIds.includes(alt.id));
  const extrasPerUnit = selectedAlternatives.reduce((sum, alt) => sum + alt.extraPrice, 0);
  const finalUnitPrice = effectivePrice + extrasPerUnit;

  const toggleAlternative = (altId: string) => {
    setSelectedAltIds((prev) =>
      prev.includes(altId) ? prev.filter((id) => id !== altId) : [...prev, altId]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
    >
      <div
        className="w-full max-w-md bg-[#FAF7F2] text-[#1A1310] rounded-[2rem] overflow-hidden shadow-2xl border border-black/10 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Photography Header (Savor Center Screen Inspired) */}
        <div className="relative h-64 w-full bg-[#150F0C] shrink-0">
          <DishImage src={dish.imageUrl} alt={dish.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish details"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#1A1310] flex items-center justify-center shadow-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Detail Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#8E532E] font-medium mb-1">
              {dish.restaurant} · {dish.campusZone}
            </p>
            <h3 id="dish-modal-title" className="font-display text-2xl font-semibold text-[#1A1310]">
              {dish.name}
            </h3>
            <div className="flex items-baseline gap-2.5 mt-2 font-mono-tabular">
              <span className="text-2xl font-semibold text-[#1A1310]">₹{finalUnitPrice}</span>
              <span className="text-sm text-[#7A6F64] line-through">
                ₹{dish.regularPrice + extrasPerUnit}
              </span>
              <span className="text-xs font-medium text-[#8E532E]">
                {isUnlocked
                  ? 'CrowdDrop Unlocked'
                  : `Drop price unlocks in ${remainingNeeded} cravings`}
              </span>
            </div>
          </div>

          {/* Rating, Prep Time, Calories row (Savor style) */}
          <div className="flex items-center justify-between py-3 border-y border-black/10 text-xs text-[#594E45]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Star className="w-3.5 h-3.5 fill-[#C86832] text-[#C86832]" />
              <span className="font-mono-tabular text-[#1A1310]">{dish.rating}</span>
              <span>(240+)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#8E532E]" />
              <span>{dish.prepTime}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#8E532E]" />
              <span className="font-mono-tabular">{dish.calories} cal</span>
            </span>
          </div>

          <p className="text-sm text-[#4D433B] leading-relaxed">{dish.description}</p>

          {/* Collective Craving Meter */}
          <div className="bg-[#EFE8DD] rounded-xl p-3.5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#1A1310]">
                <Users className="w-3.5 h-3.5 text-[#C86832]" />
                <span>Collective Cravings</span>
              </span>
              <span className="font-mono-tabular text-[#594E45]">
                {dish.currentCount} / {dish.targetCount} students
              </span>
            </div>
            <div className="w-full h-2 bg-black/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C86832] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-[#6B5E53]">
              <span>Pickup: {dish.pickupWindow}</span>
              {!dish.joinedByUser && !isUnlocked && (
                <button
                  type="button"
                  onClick={() => onJoinCraving(dish.id)}
                  className="font-semibold text-[#C86832] hover:underline cursor-pointer"
                >
                  + Pledge Craving
                </button>
              )}
            </div>
          </div>

          {/* Allergen Notice & Safe Alternatives */}
          <div className="space-y-3">
            <div className="rounded-xl bg-[#F6E9DF] border border-[#C86832]/30 p-3.5">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[#B4531E] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8E3F14]">
                    Allergens Present
                  </p>
                  {allergens.length > 0 ? (
                    <p className="text-xs text-[#3D2E25] leading-relaxed">
                      Contains <span className="font-semibold">{allergens.join(' · ')}</span>.
                      Review safe swaps below if you have dietary sensitivities.
                    </p>
                  ) : (
                    <p className="text-xs text-[#3D2E25]">
                      No major allergens listed for this preparation.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {alternatives.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#594E45] inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#3F7A4D]" />
                    <span>Safe Allergen Swaps &amp; Alterations</span>
                  </p>
                  {extrasPerUnit > 0 && (
                    <span className="text-xs font-mono-tabular font-semibold text-[#8E532E]">
                      +₹{extrasPerUnit}/item
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {alternatives.map((alt) => {
                    const isSelected = selectedAltIds.includes(alt.id);
                    return (
                      <button
                        key={alt.id}
                        type="button"
                        onClick={() => toggleAlternative(alt.id)}
                        aria-pressed={isSelected}
                        className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-[#EAE3D5] border-[#3F7A4D] text-[#1A1310]'
                            : 'bg-[#F2ECE3] border-black/8 hover:border-black/25 text-[#1A1310]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                              isSelected
                                ? 'bg-[#3F7A4D] border-[#3F7A4D] text-white'
                                : 'bg-white border-black/25'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" />}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#1A1310] leading-snug">
                              {alt.label}
                            </p>
                            <p className="text-[11px] text-[#6B5E53]">
                              Replaces: {alt.replaces}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-mono-tabular font-semibold shrink-0 text-[#8E532E]">
                          {alt.extraPrice > 0 ? `+₹${alt.extraPrice}` : 'Free'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Ingredients Strip */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#594E45] mb-2.5">
              Ingredients
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {dish.ingredients.map((ing) => (
                <div
                  key={ing.name}
                  className="bg-[#F2ECE3] rounded-xl px-3 py-2 border border-black/5"
                >
                  <p className="text-xs font-medium text-[#1A1310] truncate">{ing.name}</p>
                  <p className="text-[11px] text-[#7A6F64] truncate">{ing.origin}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Purchase Stepper Bar */}
        <div className="p-4 bg-[#FAF7F2] border-t border-black/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 bg-[#EFE8DD] rounded-full px-3 py-1.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/10 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono-tabular text-sm font-semibold w-5 text-center">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/10 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onAddToOrder(dish, quantity, selectedAlternatives);
              onClose();
            }}
            className="flex-1 py-3 px-5 rounded-full bg-[#1C1410] hover:bg-[#C86832] text-[#FAF7F2] text-sm font-medium transition-colors flex items-center justify-between cursor-pointer"
          >
            <span>Add to Order</span>
            <span className="font-mono-tabular">₹{finalUnitPrice * quantity}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
