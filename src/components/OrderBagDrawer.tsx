import { Minus, Plus, ShoppingBag, Trash2, Users, X } from 'lucide-react';
import type { CartItem } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface OrderBagDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  charityDiscountPct: number;
  tokenDiscountPct: number;
  festivalDiscountPct?: number;
  gameDiscountPct?: number;
  freeDessertName?: string | null;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onProceedToPayment: () => void;
  onOpenSplitModal: () => void;
}

export function OrderBagDrawer({
  isOpen,
  items,
  charityDiscountPct,
  tokenDiscountPct,
  festivalDiscountPct = 0,
  gameDiscountPct = 0,
  freeDessertName,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToPayment,
  onOpenSplitModal,
}: OrderBagDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const regularTotal = items.reduce(
    (sum, item) => sum + item.regularUnitPrice * item.quantity,
    0
  );
  const charitySavings = Math.round((subtotal * charityDiscountPct) / 100);
  const tokenSavings = Math.round((subtotal * tokenDiscountPct) / 100);
  const festivalSavings = Math.round((subtotal * festivalDiscountPct) / 100);
  const gameSavings = Math.round((subtotal * gameDiscountPct) / 100);
  const totalExtraDiscount = Math.min(
    subtotal,
    charitySavings + tokenSavings + festivalSavings + gameSavings
  );
  const finalTotal = Math.max(0, subtotal - totalExtraDiscount);
  const totalSaved = Math.max(0, regularTotal - finalTotal);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-bag-title"
    >
      <aside
        className="w-full max-w-md bg-[#FAF7F2] text-[#1A1310] h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-black/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C86832]" />
            <h2 id="order-bag-title" className="font-display text-xl font-semibold">
              Your Order Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order bag"
            className="w-9 h-9 rounded-full bg-[#EFE8DD] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <p className="font-display text-xl text-[#1A1310]">Your bag is empty</p>
              <p className="text-sm text-[#594E45] max-w-xs mx-auto">
                Add a CrowdDrop dish, a local bakery surplus item, a ₹500/₹699 Surprise Bag, or a
                Tiffin plan to get started.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.id}-${item.fulfillment}`}
                className="flex gap-3.5 bg-[#F2ECE3] rounded-2xl p-3.5 border border-black/5"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                  <DishImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1A1310] leading-snug line-clamp-1">
                        {item.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="text-[#7A6F64] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#6B5E53]">
                      {item.vendor} · {item.fulfillment}
                    </p>
                    {item.consumeBy && (
                      <p className="text-[11px] text-[#8E532E] mt-0.5">{item.consumeBy}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center gap-2 bg-white rounded-full px-2 py-1 border border-black/10">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-black/5 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono-tabular text-xs font-semibold w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-black/5 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="font-mono-tabular text-right">
                      <span className="text-sm font-semibold text-[#1A1310]">
                        ₹{item.unitPrice * item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-[#F2ECE3] border-t border-black/10 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#594E45]">
                <span>Bag Subtotal</span>
                <span className="font-mono-tabular">₹{subtotal}</span>
              </div>
              {charitySavings > 0 && (
                <div className="flex justify-between text-[#8E532E] font-medium">
                  <span>Charity Bulk Supporter Discount ({charityDiscountPct}%)</span>
                  <span className="font-mono-tabular">-₹{charitySavings}</span>
                </div>
              )}
              {tokenSavings > 0 && (
                <div className="flex justify-between text-[#8E532E] font-medium">
                  <span>15-Token Sticker Reward ({tokenDiscountPct}%)</span>
                  <span className="font-mono-tabular">-₹{tokenSavings}</span>
                </div>
              )}
              {festivalSavings > 0 && (
                <div className="flex justify-between text-[#8E532E] font-medium">
                  <span>Festive Season Discount ({festivalDiscountPct}%)</span>
                  <span className="font-mono-tabular">-₹{festivalSavings}</span>
                </div>
              )}
              {gameSavings > 0 && (
                <div className="flex justify-between text-[#8E532E] font-medium">
                  <span>Food Arcade Win Streak ({gameDiscountPct}%)</span>
                  <span className="font-mono-tabular">-₹{gameSavings}</span>
                </div>
              )}
              {freeDessertName && (
                <div className="flex justify-between text-[#8E532E] font-semibold">
                  <span>{freeDessertName}</span>
                  <span className="font-mono-tabular">FREE</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-[#1A1310] pt-1 border-t border-black/10">
                <span>Total Payable</span>
                <span className="font-mono-tabular">₹{finalTotal}</span>
              </div>
              {totalSaved > 0 && (
                <p className="text-xs text-[#8E532E]">
                  You save ₹{totalSaved} compared to individual menu prices.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToPayment();
                }}
                className="w-full py-3.5 rounded-full bg-[#1C1410] hover:bg-[#C86832] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Proceed to Payment · ₹{finalTotal}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSplitModal();
                }}
                className="w-full py-3 rounded-full border border-[#1C1410]/25 hover:border-[#C86832] text-[#1A1310] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Split This Bill With Friends</span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
