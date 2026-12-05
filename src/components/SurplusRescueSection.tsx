import { useState } from 'react';
import { Clock, Gift, PackageCheck, Plus, ShieldCheck, Store, Truck, X } from 'lucide-react';
import type { SurplusItem, SurpriseBag } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface SurplusRescueSectionProps {
  surplusItems: SurplusItem[];
  surpriseBags: SurpriseBag[];
  onReserveSurplus: (
    item: SurplusItem,
    fulfillment: 'Shop Pickup' | 'App Delivery'
  ) => Promise<void>;
  onOrderSurpriseBag: (
    bag: SurpriseBag,
    fulfillment: 'Shop Pickup' | 'App Delivery'
  ) => Promise<void>;
  onCreateSurplus: (payload: {
    name: string;
    bakeryName: string;
    area: string;
    originalPrice: number;
    discountedPrice: number;
    quantityLeft: number;
    pickupWindow: string;
    consumeBy: string;
    description: string;
  }) => Promise<void>;
}

export function SurplusRescueSection({
  surplusItems,
  surpriseBags,
  onReserveSurplus,
  onOrderSurpriseBag,
  onCreateSurplus,
}: SurplusRescueSectionProps) {
  const [activeView, setActiveView] = useState<'exact' | 'surprise'>('exact');
  const [fulfillmentMap, setFulfillmentMap] = useState<
    Record<string, 'Shop Pickup' | 'App Delivery'>
  >({});
  const [unboxedBagId, setUnboxedBagId] = useState<string | null>(null);
  const [orderedBagIds, setOrderedBagIds] = useState<string[]>([]);
  const [showListModal, setShowListModal] = useState(false);

  const [itemName, setItemName] = useState('');
  const [bakeryName, setBakeryName] = useState('');
  const [originalPrice, setOriginalPrice] = useState('420');
  const [discountedPrice, setDiscountedPrice] = useState('169');
  const [quantityLeft, setQuantityLeft] = useState('5');
  const [pickupWindow, setPickupWindow] = useState('8:30 PM – 9:45 PM Today');
  const [consumeBy, setConsumeBy] = useState('Consume by 11:00 AM Tomorrow');
  const [submitting, setSubmitting] = useState(false);

  const getFulfillment = (id: string) => fulfillmentMap[id] ?? 'Shop Pickup';

  const handleBagReserve = async (bag: SurpriseBag) => {
    await onOrderSurpriseBag(bag, getFulfillment(bag.id));
    setOrderedBagIds((prev) => (prev.includes(bag.id) ? prev : [...prev, bag.id]));
  };

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !bakeryName.trim()) return;
    setSubmitting(true);
    try {
      await onCreateSurplus({
        name: itemName,
        bakeryName,
        area: '0.4 km · Campus Market',
        originalPrice: Number(originalPrice) || 400,
        discountedPrice: Number(discountedPrice) || 160,
        quantityLeft: Number(quantityLeft) || 4,
        pickupWindow,
        consumeBy,
        description:
          'Fresh surplus items listed before closing to eliminate next-day food waste.',
      });
      setItemName('');
      setBakeryName('');
      setShowListModal(false);
      setActiveView('exact');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="surplus" className="bg-[#F2ECE3] text-[#1A1310] py-20 border-t border-black/5">
      <div className="max-w-[1240px] mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8E532E] font-medium mb-2">
              Fresh Closing-Hour Batches · Available Only After 7:00 PM
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1310]"
              style={{ textWrap: 'balance' }}
            >
              After-7PM Fresh Kitchens &amp; Surprise Bags
            </h2>
            <p className="text-sm sm:text-base text-[#594E45] mt-2">
              Available exclusively after 7:00 PM — partner bakeries &amp; kitchens release
              same-day oven-fresh evening batches before closing, never stale or leftover. Pick
              exact items or unlock a discounted Surprise Bag.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <div className="inline-flex p-1 rounded-xl bg-[#E4DACB] shrink-0">
              <button
                type="button"
                onClick={() => setActiveView('exact')}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeView === 'exact'
                    ? 'bg-[#1C1410] text-[#FAF7F2]'
                    : 'text-[#594E45] hover:text-[#1A1310]'
                }`}
              >
                7PM+ Fresh Batches
              </button>
              <button
                type="button"
                onClick={() => setActiveView('surprise')}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeView === 'surprise'
                    ? 'bg-[#1C1410] text-[#FAF7F2]'
                    : 'text-[#594E45] hover:text-[#1A1310]'
                }`}
              >
                Surprise Bags (₹299–₹999)
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowListModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#1C1410]/25 hover:border-[#C86832] text-sm font-medium text-[#1A1310] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Bakery Partner Listing</span>
            </button>
          </div>
        </div>

        {/* View 1: Exact Surplus Items */}
        {activeView === 'exact' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {surplusItems.map((item) => {
              const fulfillment = getFulfillment(item.id);
              const soldOut = item.quantityLeft <= 0;
              return (
                <article
                  key={item.id}
                  className="bg-[#FAF7F2] rounded-2xl overflow-hidden border border-black/8 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#1C1410]">
                      <DishImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#7A6F64]">
                        <span>
                          {item.bakeryName} · {item.area}
                        </span>
                        <span className="font-mono-tabular font-semibold text-[#8E532E]">
                          {item.quantityLeft} left
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-semibold text-[#1A1310] leading-snug">
                        {item.name}
                      </h3>

                      <p className="text-sm text-[#594E45] leading-relaxed">{item.description}</p>

                      {/* Explicit Pickup & Consume-by Times */}
                      <div className="bg-[#F2ECE3] rounded-xl p-3 space-y-1.5 text-xs">
                        <div className="flex items-center gap-2 text-[#1A1310]">
                          <Clock className="w-3.5 h-3.5 text-[#C86832] shrink-0" />
                          <span>
                            <strong>Pickup:</strong> {item.pickupWindow}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[#594E45]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#8E532E] shrink-0" />
                          <span>
                            <strong>{item.consumeBy}</strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 space-y-3">
                    {/* Fulfillment toggle: Shop Pickup vs App Delivery */}
                    <div className="grid grid-cols-2 gap-2">
                      {(['Shop Pickup', 'App Delivery'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() =>
                            setFulfillmentMap((prev) => ({ ...prev, [item.id]: mode }))
                          }
                          className={`py-2 px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            fulfillment === mode
                              ? 'bg-[#1C1410] text-[#FAF7F2]'
                              : 'bg-[#EFE8DD] text-[#594E45] hover:text-[#1A1310]'
                          }`}
                        >
                          {mode === 'Shop Pickup' ? (
                            <Store className="w-3.5 h-3.5" />
                          ) : (
                            <Truck className="w-3.5 h-3.5" />
                          )}
                          <span>{mode}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-black/10">
                      <div className="flex items-baseline gap-2 font-mono-tabular">
                        <span className="text-xl font-semibold text-[#1A1310]">
                          ₹{item.discountedPrice}
                        </span>
                        <span className="text-xs text-[#7A6F64] line-through">
                          ₹{item.originalPrice}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={soldOut}
                        onClick={() => onReserveSurplus(item, fulfillment)}
                        className="px-4 py-2 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-45"
                      >
                        {soldOut ? 'Claimed Out' : 'Reserve Item'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* View 2: Surprise Bags (₹299, ₹500, ₹699, ₹999) */}
        {activeView === 'surprise' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {surpriseBags.map((bag) => {
              const fulfillment = getFulfillment(bag.id);
              const isOrdered = orderedBagIds.includes(bag.id);
              const isUnboxed = unboxedBagId === bag.id;

              return (
                <article
                  key={bag.id}
                  className="bg-[#1C1410] text-[#FAF7F2] rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 border border-white/10"
                >
                  <div className="sm:col-span-5 relative min-h-[210px]">
                    <DishImage
                      src={bag.imageUrl}
                      alt={bag.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 text-xs text-[#FAF7F2]">
                      <p className="font-mono-tabular text-lg font-semibold">₹{bag.price}</p>
                      <p className="text-[11px] text-[#D8CEC2]">
                        Guaranteed ₹{bag.estimatedValue}+ value
                      </p>
                    </div>
                  </div>

                  <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#D89B72]">
                        <span>{bag.partnerName}</span>
                        <span className="font-mono-tabular">{bag.remaining} bags left</span>
                      </div>

                      <h3 className="font-display text-xl font-semibold text-[#FAF7F2]">
                        {bag.title}
                      </h3>

                      <p className="text-xs text-[#D8CEC2] leading-relaxed">{bag.hintCategory}</p>

                      <div className="text-xs text-[#B5A99B] pt-1 space-y-1">
                        <p>Pickup: {bag.pickupWindow}</p>
                        <p>{bag.consumeBy}</p>
                      </div>
                    </div>

                    {/* Mystery Reveal Box after ordering */}
                    {isUnboxed ? (
                      <div className="bg-[#291E18] border border-[#C86832]/40 rounded-xl p-3 space-y-1.5">
                        <p className="text-xs font-semibold text-[#E89B6C] inline-flex items-center gap-1.5">
                          <PackageCheck className="w-3.5 h-3.5" />
                          <span>Delivered &amp; Unboxed Surprise Contents</span>
                        </p>
                        <ul className="text-xs text-[#FAF7F2] space-y-0.5">
                          {bag.revealedItems.map((entry) => (
                            <li key={entry}>· {entry}</li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          {(['Shop Pickup', 'App Delivery'] as const).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() =>
                                setFulfillmentMap((prev) => ({ ...prev, [bag.id]: mode }))
                              }
                              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                fulfillment === mode
                                  ? 'bg-[#FAF7F2] text-[#1C1410]'
                                  : 'bg-white/10 text-[#D8CEC2] hover:bg-white/15'
                              }`}
                            >
                              {mode}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            disabled={bag.remaining <= 0}
                            onClick={() => handleBagReserve(bag)}
                            className="flex-1 py-2.5 px-4 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-45"
                          >
                            <Gift className="w-3.5 h-3.5" />
                            <span>
                              {bag.remaining <= 0
                                ? 'Sold Out Tonight'
                                : `Add ₹${bag.price} Mystery Bag`}
                            </span>
                          </button>

                          {isOrdered && (
                            <button
                              type="button"
                              onClick={() => setUnboxedBagId(bag.id)}
                              className="px-3 py-2.5 rounded-full border border-[#E89B6C]/50 text-[#E89B6C] hover:bg-[#C86832]/15 text-xs font-medium whitespace-nowrap cursor-pointer"
                            >
                              Simulate Unbox
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Partner Bakery Surplus Listing Modal */}
      {showListModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowListModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="list-surplus-title"
        >
          <div
            className="w-full max-w-lg bg-[#FAF7F2] text-[#1A1310] rounded-3xl p-6 shadow-2xl border border-black/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 id="list-surplus-title" className="font-display text-2xl font-semibold">
                List End-of-Day Surplus
              </h3>
              <button
                type="button"
                onClick={() => setShowListModal(false)}
                className="w-9 h-9 rounded-full bg-[#EFE8DD] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#594E45] mb-5">
              For local bakeries &amp; kitchens: publish remaining fresh food with clear pickup and
              consume-by times before closing.
            </p>

            <form onSubmit={handlePartnerSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Surplus Item Name
                  </label>
                  <input
                    type="text"
                    required
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="e.g., 4x Chocolate Eclairs"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Bakery / Restaurant
                  </label>
                  <input
                    type="text"
                    required
                    value={bakeryName}
                    onChange={(e) => setBakeryName(e.target.value)}
                    placeholder="e.g., Maison Crumb"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Original (₹)
                  </label>
                  <input
                    type="number"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm font-mono-tabular focus:outline-none focus:border-[#C86832]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Surplus (₹)
                  </label>
                  <input
                    type="number"
                    value={discountedPrice}
                    onChange={(e) => setDiscountedPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm font-mono-tabular focus:outline-none focus:border-[#C86832]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Boxes Left
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quantityLeft}
                    onChange={(e) => setQuantityLeft(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm font-mono-tabular focus:outline-none focus:border-[#C86832]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Pickup Window
                  </label>
                  <input
                    type="text"
                    required
                    value={pickupWindow}
                    onChange={(e) => setPickupWindow(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#594E45] mb-1">
                    Consume-By Time
                  </label>
                  <input
                    type="text"
                    required
                    value={consumeBy}
                    onChange={(e) => setConsumeBy(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowListModal(false)}
                  className="px-4 py-2.5 rounded-full text-sm font-medium text-[#594E45] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-medium cursor-pointer"
                >
                  {submitting ? 'Publishing...' : 'Publish Surplus Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
