import { Award, CheckCircle2, Receipt, X } from 'lucide-react';
import type { ReceiptData } from '../types/index.ts';

interface ReceiptRollDownProps {
  receipt: ReceiptData | null;
  onClose: () => void;
  onOpenTokens: () => void;
}

export function ReceiptRollDown({
  receipt,
  onClose,
  onOpenTokens,
}: ReceiptRollDownProps) {
  if (!receipt) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm px-4 pt-0 pb-8 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
    >
      {/* Paper Receipt Rolling Down Directly From Top Edge */}
      <div
        className="w-full max-w-md animate-receipt-roll bg-[#FFFDF8] text-[#1A1310] shadow-[0_30px_90px_rgba(0,0,0,0.65)] border-x border-b border-black/15 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Receipt Slot Bar */}
        <div className="h-3 bg-gradient-to-b from-[#D9D0C3] to-[#FFFDF8]" />

        <div className="px-6 pt-5 pb-7 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#8E532E] font-semibold">
                <Receipt className="w-3.5 h-3.5" />
                <span>Official Order Receipt</span>
              </div>
              <h2 id="receipt-title" className="font-display text-2xl font-semibold mt-1">
                Savora
              </h2>
              <p className="font-mono-tabular text-xs text-[#6B5E53]">
                {receipt.receiptNumber} · {receipt.createdAt}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              className="w-8 h-8 rounded-full bg-[#EFE8DD] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Payment Status */}
          <div className="flex items-center justify-between bg-[#F3ECE1] rounded-xl px-4 py-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A1310]">
              <CheckCircle2 className="w-4 h-4 text-[#C86832]" />
              <span>{receipt.isPaidNow ? 'PAYMENT CONFIRMED' : 'CASH ON DELIVERY'}</span>
            </span>
            <span className="text-[#594E45] font-medium">{receipt.paymentDetail}</span>
          </div>

          {/* Dotted Receipt Divider */}
          <div className="border-t-2 border-dashed border-[#D6CEC2]" />

          {/* Line Items */}
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between font-semibold text-[#6B5E53] uppercase tracking-wider text-[11px]">
              <span>Item</span>
              <span>Amount</span>
            </div>
            {receipt.items.map((item, idx) => (
              <div key={`${item.title}-${idx}`} className="flex items-start justify-between gap-3">
                <span className="text-[#1A1310] font-medium">
                  {item.quantity}x {item.title}
                </span>
                <span className="font-mono-tabular text-[#1A1310] shrink-0">
                  ₹{item.paidTotal}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t-2 border-dashed border-[#D6CEC2]" />

          {/* Detailed Financial Breakdown */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[#594E45]">
              <span>Actual Menu Price</span>
              <span className="font-mono-tabular">₹{receipt.actualPrice}</span>
            </div>
            {receipt.batchSavings > 0 && (
              <div className="flex justify-between text-[#8E532E]">
                <span>CrowdDrop / Surplus Savings</span>
                <span className="font-mono-tabular">-₹{receipt.batchSavings}</span>
              </div>
            )}
            {receipt.charityDiscountAmount > 0 && (
              <div className="flex justify-between text-[#8E532E]">
                <span>Charity Bulk Discount</span>
                <span className="font-mono-tabular">-₹{receipt.charityDiscountAmount}</span>
              </div>
            )}
            {receipt.tokenDiscountAmount > 0 && (
              <div className="flex justify-between text-[#8E532E]">
                <span>Token Sticker Discount</span>
                <span className="font-mono-tabular">-₹{receipt.tokenDiscountAmount}</span>
              </div>
            )}
            {(receipt.festivalDiscountAmount || 0) > 0 && (
              <div className="flex justify-between text-[#8E532E]">
                <span>Festive Tradition Discount</span>
                <span className="font-mono-tabular">-₹{receipt.festivalDiscountAmount}</span>
              </div>
            )}
            {(receipt.gameDiscountAmount || 0) > 0 && (
              <div className="flex justify-between text-[#8E532E]">
                <span>Food Arcade Win Streak Discount</span>
                <span className="font-mono-tabular">-₹{receipt.gameDiscountAmount}</span>
              </div>
            )}
            {receipt.freeDessertName && (
              <div className="flex justify-between text-[#8E532E] font-medium">
                <span>{receipt.freeDessertName}</span>
                <span className="font-mono-tabular">FREE</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-[#8E532E] pt-1">
              <span>Total Discount Received</span>
              <span className="font-mono-tabular">-₹{receipt.totalDiscountReceived}</span>
            </div>

            <div className="border-t border-black/15 pt-3 mt-2 flex justify-between items-baseline">
              <span className="font-semibold text-base text-[#1A1310]">
                {receipt.isPaidNow ? 'Amount Paid' : 'Required to Pay on Delivery'}
              </span>
              <span className="font-mono-tabular text-2xl font-bold text-[#1A1310]">
                ₹{receipt.requiredToPay}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTokens();
              }}
              className="w-full py-3 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>Rate Restaurant / Rider &amp; Collect Token Sticker</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-full border border-black/15 hover:border-black/40 text-xs font-medium text-[#1A1310] transition-colors cursor-pointer"
            >
              Done &amp; Return
            </button>
          </div>
        </div>

        {/* Serrated Paper Bottom Edge */}
        <div
          aria-hidden="true"
          className="h-3 w-full bg-[#FFFDF8]"
          style={{
            clipPath:
              'polygon(0 0, 100% 0, 100% 40%, 96% 100%, 92% 40%, 88% 100%, 84% 40%, 80% 100%, 76% 40%, 72% 100%, 68% 40%, 64% 100%, 60% 40%, 56% 100%, 52% 40%, 48% 100%, 44% 40%, 40% 100%, 36% 40%, 32% 100%, 28% 40%, 24% 100%, 20% 40%, 16% 100%, 12% 40%, 8% 100%, 4% 40%, 0 100%)',
          }}
        />
      </div>
    </div>
  );
}
