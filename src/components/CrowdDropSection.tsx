import { useState } from 'react';
import { Check, Plus, Users, X } from 'lucide-react';
import type { CrowdDropItem, DishCategory } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface CrowdDropSectionProps {
  items: CrowdDropItem[];
  isFirstBelowHero?: boolean;
  onJoinCraving: (id: string) => Promise<void>;
  onAddToCart: (item: CrowdDropItem) => void;
  onSelectDish: (item: CrowdDropItem) => void;
  onCreateCraving: (payload: {
    name: string;
    restaurant: string;
    campusZone: string;
    category: DishCategory;
    regularPrice: number;
    dropPrice: number;
    targetCount: number;
    pickupWindow: string;
    description: string;
  }) => Promise<void>;
}

const CATEGORIES: ('All' | DishCategory)[] = [
  'All',
  'Mains',
  'Biryani & Bowls',
  'Bakery & Snacks',
];

export function CrowdDropSection({
  items,
  isFirstBelowHero = true,
  onJoinCraving,
  onAddToCart,
  onSelectDish,
  onCreateCraving,
}: CrowdDropSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | DishCategory>('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [name, setName] = useState('');
  const [restaurant, setRestaurant] = useState('');
  const [campusZone, setCampusZone] = useState('North Quad Gate');
  const [category, setCategory] = useState<DishCategory>('Mains');
  const [regularPrice, setRegularPrice] = useState('320');
  const [dropPrice, setDropPrice] = useState('189');
  const [targetCount, setTargetCount] = useState('30');
  const [pickupWindow, setPickupWindow] = useState('8:00 PM – 9:00 PM');
  const [description, setDescription] = useState('');

  const filteredItems =
    activeCategory === 'All'
      ? items
      : items.filter((item) => item.category === activeCategory);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim() || !restaurant.trim()) {
      setFormError('Please enter both the dish name and restaurant.');
      return;
    }
    setSubmitting(true);
    try {
      await onCreateCraving({
        name,
        restaurant,
        campusZone,
        category,
        regularPrice: Number(regularPrice) || 300,
        dropPrice: Number(dropPrice) || 199,
        targetCount: Number(targetCount) || 25,
        pickupWindow,
        description,
      });
      setName('');
      setRestaurant('');
      setDescription('');
      setShowCreateModal(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to post craving.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="crowddrops"
      className={
        isFirstBelowHero
          ? 'relative -mt-8 rounded-t-[2.5rem] bg-[#FAF7F2] text-[#1A1310] pt-16 pb-20 border-t border-white/10'
          : 'bg-[#FAF7F2] text-[#1A1310] pt-16 pb-20 border-t border-black/5'
      }
    >
      <div className="max-w-[1240px] mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#8E532E] font-medium mb-2">
              01. Collective Demand Engine
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1310]"
              style={{ textWrap: 'balance' }}
            >
              Our Menu · Live CrowdDrops
            </h2>
            <p className="text-sm sm:text-base text-[#594E45] max-w-2xl mt-2">
              Share cravings in advance with classmates. Once a dish hits its campus threshold, the
              CrowdDrop price unlocks for every student in the batch.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1C1410] hover:bg-[#C86832] text-[#FAF7F2] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Post a Craving</span>
          </button>
        </div>

        {/* Category Filter Segmented Bar (Savor Menu Screen Inspired) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1C1410] text-[#FAF7F2]'
                    : 'bg-[#EFE8DD] text-[#594E45] hover:bg-[#E4DACB] hover:text-[#1A1310]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 3-Column Dark Espresso Food Card Grid (matching Savor "Our Menu" dark cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredItems.map((item) => {
            const isUnlocked = item.currentCount >= item.targetCount;
            const remaining = Math.max(0, item.targetCount - item.currentCount);
            const pct = Math.min(100, Math.round((item.currentCount / item.targetCount) * 100));

            return (
              <article
                key={item.id}
                className="group bg-[#1C1410] text-[#FAF7F2] rounded-2xl overflow-hidden shadow-sm hover:-translate-y-0.5 transition-transform duration-200 flex flex-col"
              >
                {/* Dish Image Triggering Savor Detail View */}
                <button
                  type="button"
                  onClick={() => onSelectDish(item)}
                  className="relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C86832]"
                >
                  <DishImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C1410] via-transparent to-black/20" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#E8DDD0]">
                    <span className="truncate">{item.campusZone}</span>
                    <span className="font-mono-tabular shrink-0">{item.pickupWindow}</span>
                  </div>
                </button>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#D89B72] mb-1 truncate">{item.restaurant}</p>
                    <button
                      type="button"
                      onClick={() => onSelectDish(item)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="font-display text-lg font-semibold text-[#FAF7F2] leading-snug hover:text-[#E89B6C] transition-colors">
                        {item.name}
                      </h3>
                    </button>
                  </div>

                  {/* Collective Demand Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[#D8CEC2]">
                        <Users className="w-3.5 h-3.5 text-[#C86832]" />
                        <span>
                          {isUnlocked ? 'CrowdDrop Unlocked' : `${remaining} more to unlock`}
                        </span>
                      </span>
                      <span className="font-mono-tabular text-[#FAF7F2]">
                        {item.currentCount}/{item.targetCount}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isUnlocked ? 'bg-[#E59D6C]' : 'bg-[#C86832]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Price & Actions Row */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2 font-mono-tabular">
                      <span className="text-lg font-semibold text-[#FAF7F2]">
                        ₹{item.dropPrice}
                      </span>
                      <span className="text-xs text-[#9E9185] line-through">
                        ₹{item.regularPrice}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isUnlocked && (
                        <button
                          type="button"
                          onClick={() => onJoinCraving(item.id)}
                          disabled={item.joinedByUser}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            item.joinedByUser
                              ? 'bg-white/10 text-[#D8CEC2] cursor-default'
                              : 'border border-white/20 hover:border-[#C86832] text-[#FAF7F2]'
                          }`}
                        >
                          {item.joinedByUser ? (
                            <span className="inline-flex items-center gap-1">
                              <Check className="w-3 h-3" /> Craving Joined
                            </span>
                          ) : (
                            'Join Craving'
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onAddToCart(item)}
                        aria-label={`Add ${item.name} to order`}
                        className="w-9 h-9 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Create Craving Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowCreateModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-craving-title"
        >
          <div
            className="w-full max-w-lg bg-[#FAF7F2] text-[#1A1310] rounded-3xl p-6 shadow-2xl border border-black/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 id="post-craving-title" className="font-display text-2xl font-semibold">
                Start a Campus Craving
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="w-9 h-9 rounded-full bg-[#EFE8DD] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#594E45] mb-5">
              Request a dish in advance. Partner kitchens lock in the CrowdDrop price once enough
              students join.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Dish Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Paneer Tikka Wrap"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Restaurant / Cafe
                  </label>
                  <input
                    type="text"
                    required
                    value={restaurant}
                    onChange={(e) => setRestaurant(e.target.value)}
                    placeholder="e.g., Copper & Ember"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DishCategory)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                  >
                    <option value="Mains">Mains</option>
                    <option value="Biryani & Bowls">Biryani & Bowls</option>
                    <option value="Bakery & Snacks">Bakery & Snacks</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Campus Drop Zone
                  </label>
                  <input
                    type="text"
                    value={campusZone}
                    onChange={(e) => setCampusZone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Pickup Window
                  </label>
                  <input
                    type="text"
                    value={pickupWindow}
                    onChange={(e) => setPickupWindow(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Regular (₹)
                  </label>
                  <input
                    type="number"
                    min="50"
                    value={regularPrice}
                    onChange={(e) => setRegularPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm font-mono-tabular focus:outline-none focus:border-[#C86832]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Target Drop (₹)
                  </label>
                  <input
                    type="number"
                    min="30"
                    value={dropPrice}
                    onChange={(e) => setDropPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm font-mono-tabular focus:outline-none focus:border-[#C86832]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Students Needed
                  </label>
                  <input
                    type="number"
                    min="5"
                    value={targetCount}
                    onChange={(e) => setTargetCount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm font-mono-tabular focus:outline-none focus:border-[#C86832]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#594E45] mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Spice preference, vegan option, hostel gate drop..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                />
              </div>

              {formError && <p className="text-xs text-red-700">{formError}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-full text-sm font-medium text-[#594E45] hover:bg-black/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Posting...' : 'Publish Craving'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
