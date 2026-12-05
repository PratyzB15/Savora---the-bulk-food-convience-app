'use client';

import { useState } from 'react';
import { Dumbbell, Flame, Plus, Star } from 'lucide-react';
import type { GymMealCategory, GymMealItem } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface GymProteinSectionProps {
  meals: GymMealItem[];
  onAddToCart: (meal: GymMealItem) => void;
}

const GYM_FILTERS: ('All Fuel' | GymMealCategory)[] = [
  'All Fuel',
  'Protein Bowls',
  'Protein Milkshakes',
  'Low-Cal Salads',
];

export function GymProteinSection({ meals, onAddToCart }: GymProteinSectionProps) {
  const [activeTab, setActiveTab] = useState<'All Fuel' | GymMealCategory>('All Fuel');

  const visibleMeals =
    activeTab === 'All Fuel' ? meals : meals.filter((m) => m.category === activeTab);

  return (
    <section
      id="gym"
      className="bg-[#150F0C] text-[#FAF7F2] py-20 border-t border-white/10"
    >
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
          <div>
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#D89B72] font-medium mb-2">
              <Dumbbell className="w-3.5 h-3.5 text-[#E89B6C]" />
              <span>Gym &amp; Macro Kitchens</span>
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF7F2]"
              style={{ textWrap: 'balance' }}
            >
              High-Protein Bowls, Clean Cuts &amp; Whey Shakes
            </h2>
            <p className="text-sm sm:text-base text-[#D8CEC2] max-w-2xl mt-2">
              Built for gym-goers and lifters—transparent macro counts, zero refined sugar whey
              milkshakes, and low-calorie clean meals from partner athletic cafes.
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {GYM_FILTERS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#C86832] text-white'
                      : 'bg-[#1C1410] text-[#D8CEC2] border border-white/10 hover:border-[#C86832]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleMeals.map((meal) => (
            <article
              key={meal.id}
              className="bg-[#1C1410] border border-white/10 rounded-2xl overflow-hidden flex flex-col hover:border-[#C86832]/50 transition-colors"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <DishImage
                  src={meal.imageUrl}
                  alt={meal.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1410] via-transparent to-black/20" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#E8DDD0]">
                  <span className="font-mono-tabular font-semibold text-[#E89B6C]">
                    {meal.proteinGrams}g Protein · {meal.calories} kcal
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular">
                    <Star className="w-3 h-3 fill-[#E89B6C] text-[#E89B6C]" />
                    {meal.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-[#D89B72] mb-1">
                    {meal.cafe} · {meal.prepTime}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#FAF7F2] leading-snug mb-1.5">
                    {meal.name}
                  </h3>
                  <p className="text-xs text-[#B5A99B] leading-relaxed line-clamp-2">
                    {meal.description}
                  </p>
                </div>

                {/* Macro Telemetry Strip */}
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#150F0C] border border-white/5 p-3 text-center">
                  <div>
                    <p className="font-mono-tabular text-sm font-semibold text-[#E89B6C]">
                      {meal.proteinGrams}g
                    </p>
                    <p className="text-[11px] text-[#9E9185]">Protein</p>
                  </div>
                  <div>
                    <p className="font-mono-tabular text-sm font-semibold text-[#FAF7F2] inline-flex items-center justify-center gap-1">
                      <Flame className="w-3 h-3 text-[#C86832]" />
                      {meal.calories}
                    </p>
                    <p className="text-[11px] text-[#9E9185]">kcal</p>
                  </div>
                  <div>
                    <p className="font-mono-tabular text-sm font-semibold text-[#FAF7F2]">
                      {meal.carbsGrams}g / {meal.fatGrams}g
                    </p>
                    <p className="text-[11px] text-[#9E9185]">Carb / Fat</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2 font-mono-tabular">
                    <span className="text-lg font-semibold text-[#FAF7F2]">₹{meal.price}</span>
                    <span className="text-xs text-[#9E9185] line-through">
                      ₹{meal.regularPrice}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddToCart(meal)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Fuel</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
