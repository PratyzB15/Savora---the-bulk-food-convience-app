import { useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { CartItem, PaymentMethod, ReceiptData } from '../types/index.ts';

interface PaymentGatewayViewProps {
  items: CartItem[];
  charityDiscountPct: number;
  tokenDiscountPct: number;
  festivalDiscountPct?: number;
  gameDiscountPct?: number;
  freeDessertName?: string | null;
  splitUserShare?: number | null;
  onBack: () => void;
  onCompletePayment: (receipt: ReceiptData) => void;
}

const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra'];

export function PaymentGatewayView({
  items,
  charityDiscountPct,
  tokenDiscountPct,
  festivalDiscountPct = 0,
  gameDiscountPct = 0,
  freeDessertName,
  splitUserShare,
  onBack,
  onCompletePayment,
}: PaymentGatewayViewProps) {
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('campus.student@okaxis');
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [cardLast4, setCardLast4] = useState('4242');
  const [processing, setProcessing] = useState(false);

  const regularPriceTotal = items.reduce(
    (sum, item) => sum + item.regularUnitPrice * item.quantity,
    0
  );
  const bagSubtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const batchSavings = Math.max(0, regularPriceTotal - bagSubtotal);
  const charityDiscountAmount = Math.round((bagSubtotal * charityDiscountPct) / 100);
  const tokenDiscountAmount = Math.round((bagSubtotal * tokenDiscountPct) / 100);
  const festivalDiscountAmount = Math.round((bagSubtotal * festivalDiscountPct) / 100);
  const gameDiscountAmount = Math.round((bagSubtotal * gameDiscountPct) / 100);
  const totalCombinedDiscount = Math.min(
    bagSubtotal,
    charityDiscountAmount + tokenDiscountAmount + festivalDiscountAmount + gameDiscountAmount
  );
  const netOrderPayable = Math.max(0, bagSubtotal - totalCombinedDiscount);
  const finalRequiredToPay =
    typeof splitUserShare === 'number' && splitUserShare > 0
      ? splitUserShare
      : netOrderPayable;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    const paymentDetail =
      method === 'UPI'
        ? `UPI (${upiId || 'campus@upi'})`
        : method === 'Net Banking'
          ? `Net Banking · ${selectedBank}`
          : method === 'Card'
            ? `Card ending in •••• ${cardLast4.slice(-4) || '4242'}`
            : 'Cash / Pay on Delivery & Pickup';

    setTimeout(() => {
      const now = new Date();
      const receipt: ReceiptData = {
        receiptNumber: `CP-${now.getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`,
        createdAt: now.toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        paymentMethod: method,
        paymentDetail,
        items: items.map((i) => ({
          title: i.title,
          quantity: i.quantity,
          regularTotal: i.regularUnitPrice * i.quantity,
          paidTotal: i.unitPrice * i.quantity,
        })),
        actualPrice: regularPriceTotal,
        batchSavings,
        charityDiscountAmount,
        tokenDiscountAmount,
        festivalDiscountAmount,
        gameDiscountAmount,
        freeDessertName: freeDessertName || null,
        totalDiscountReceived: batchSavings + totalCombinedDiscount,
        requiredToPay: finalRequiredToPay,
        isPaidNow: method !== 'COD',
      };
      setProcessing(false);
      onCompletePayment(receipt);
    }, 380);
  };

  return (
    <div className="min-h-screen bg-[#150F0C] text-[#FAF7F2] py-10 px-6">
      <div className="max-w-[1040px] mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#D8CEC2] hover:text-[#FAF7F2] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Savora</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#D89B72]">
            <ShieldCheck className="w-4 h-4" />
            <span>Encrypted Campus Checkout</span>
          </span>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#D89B72] mb-2">
            Finalize Payment Mode
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF7F2]">
            Choose How You&apos;d Like to Pay
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Payment Methods */}
          <form
            onSubmit={handleConfirm}
            className="lg:col-span-7 bg-[#FAF7F2] text-[#1A1310] rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { id: 'UPI', label: 'UPI', icon: Smartphone },
                  { id: 'Net Banking', label: 'Net Banking', icon: Building2 },
                  { id: 'Card', label: 'Card', icon: CreditCard },
                  { id: 'COD', label: 'Cash / COD', icon: Banknote },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = method === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMethod(id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-2 ${
                      active
                        ? 'bg-[#1C1410] text-[#FAF7F2] border-[#1C1410]'
                        : 'bg-[#F2ECE3] text-[#1A1310] border-black/10 hover:border-[#C86832]'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'text-[#E89B6C]' : 'text-[#8E532E]'}`} />
                    <span className="text-xs font-semibold whitespace-nowrap">{label}</span>
                  </button>
                );
              })}
            </div>

            {method === 'UPI' && (
              <div className="bg-[#F2ECE3] rounded-2xl p-4 space-y-3">
                <label className="block text-xs font-semibold text-[#1A1310]">
                  Enter UPI ID (GPay / PhonePe / Paytm / BHIM)
                </label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                />
                <p className="text-xs text-[#594E45]">
                  Instant verification with zero gateway fee.
                </p>
              </div>
            )}

            {method === 'Net Banking' && (
              <div className="bg-[#F2ECE3] rounded-2xl p-4 space-y-3">
                <label className="block text-xs font-semibold text-[#1A1310]">
                  Select Your Bank
                </label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                >
                  {BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#594E45]">
                  Redirects cleanly via verified campus banking handshake.
                </p>
              </div>
            )}

            {method === 'Card' && (
              <div className="bg-[#F2ECE3] rounded-2xl p-4 space-y-3">
                <label className="block text-xs font-semibold text-[#1A1310]">
                  Debit / Credit Card Number
                </label>
                <input
                  type="text"
                  required
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value)}
                  placeholder="•••• •••• •••• 4242"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-black/15 text-sm font-mono-tabular focus:outline-none focus:border-[#C86832]"
                />
                <p className="text-xs text-[#594E45]">
                  Visa, Mastercard, and RuPay supported.
                </p>
              </div>
            )}

            {method === 'COD' && (
              <div className="bg-[#F2ECE3] rounded-2xl p-4 space-y-2">
                <p className="text-sm font-semibold text-[#1A1310]">
                  Cash on Delivery / Pay at Bakery Counter
                </p>
                <p className="text-xs text-[#594E45] leading-relaxed">
                  Keep ₹{finalRequiredToPay} ready upon pickup or doorstep delivery. No advance
                  online charge will be deducted now.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={processing}
              className="w-full py-4 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {processing
                  ? 'Confirming Payment...'
                  : method === 'COD'
                    ? `Confirm COD Order · ₹${finalRequiredToPay}`
                    : `Pay ₹${finalRequiredToPay} via ${method}`}
              </span>
            </button>
          </form>

          {/* Right: Live Price Breakdown */}
          <div className="lg:col-span-5 bg-[#1C1410] border border-white/10 rounded-3xl p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#FAF7F2]">
              Order Summary
            </h2>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.fulfillment}`}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="text-[#FAF7F2] font-medium truncate">
                      {item.quantity}x {item.title}
                    </p>
                    <p className="text-xs text-[#B5A99B]">
                      {item.vendor} · {item.fulfillment}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-[#FAF7F2] shrink-0">
                    ₹{item.unitPrice * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2 text-sm">
              <div className="flex justify-between text-[#B5A99B]">
                <span>Actual Menu Price</span>
                <span className="font-mono-tabular line-through">₹{regularPriceTotal}</span>
              </div>
              {batchSavings > 0 && (
                <div className="flex justify-between text-[#E89B6C]">
                  <span>CrowdDrop &amp; Surplus Savings</span>
                  <span className="font-mono-tabular">-₹{batchSavings}</span>
                </div>
              )}
              {charityDiscountAmount > 0 && (
                <div className="flex justify-between text-[#E89B6C]">
                  <span>Charity Supporter Discount ({charityDiscountPct}%)</span>
                  <span className="font-mono-tabular">-₹{charityDiscountAmount}</span>
                </div>
              )}
              {tokenDiscountAmount > 0 && (
                <div className="flex justify-between text-[#E89B6C]">
                  <span>15-Token Sticker Reward ({tokenDiscountPct}%)</span>
                  <span className="font-mono-tabular">-₹{tokenDiscountAmount}</span>
                </div>
              )}
              {festivalDiscountAmount > 0 && (
                <div className="flex justify-between text-[#E89B6C]">
                  <span>Festive Season Discount ({festivalDiscountPct}%)</span>
                  <span className="font-mono-tabular">-₹{festivalDiscountAmount}</span>
                </div>
              )}
              {gameDiscountAmount > 0 && (
                <div className="flex justify-between text-[#E89B6C]">
                  <span>Food Arcade Win Streak ({gameDiscountPct}%)</span>
                  <span className="font-mono-tabular">-₹{gameDiscountAmount}</span>
                </div>
              )}
              {freeDessertName && (
                <div className="flex justify-between text-[#E89B6C] font-semibold">
                  <span>{freeDessertName}</span>
                  <span className="font-mono-tabular">FREE</span>
                </div>
              )}
              {typeof splitUserShare === 'number' && splitUserShare > 0 && (
                <div className="flex justify-between text-[#F493BA]">
                  <span>Group Split Applied (Your Share)</span>
                  <span className="font-mono-tabular">₹{splitUserShare}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-semibold text-[#FAF7F2] pt-2 border-t border-white/10">
                <span>Required to Pay</span>
                <span className="font-mono-tabular">₹{finalRequiredToPay}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
