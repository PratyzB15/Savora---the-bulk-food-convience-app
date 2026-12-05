'use client';

import { useState } from 'react';
import { Bell, BellRing, CalendarClock, CheckCircle2, Sparkles } from 'lucide-react';
import type { CartItem, CrowdDropItem, PickupLocker } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface ScheduledOrderSectionProps {
  dishes: CrowdDropItem[];
  pickupLockers?: PickupLocker[];
  onScheduleOrder: (item: CartItem, notifyReady: boolean) => void;
}

const TIME_WINDOWS = [
  '12:30 PM – 1:00 PM',
  '2:00 PM – 2:30 PM',
  '5:30 PM – 6:00 PM',
  '7:30 PM – 8:00 PM',
  '9:00 PM – 9:30 PM',
];

export function ScheduledOrderSection({
  dishes,
  onScheduleOrder,
}: ScheduledOrderSectionProps) {
  const [selectedDishId, setSelectedDishId] = useState(dishes[0]?.id || '');
  const [scheduleDay, setScheduleDay] = useState<'Today' | 'Tomorrow'>('Today');
  const [selectedWindow, setSelectedWindow] = useState(TIME_WINDOWS[0]);
  const [customTime, setCustomTime] = useState('');
  const [notifyReady, setNotifyReady] = useState(true);
  const [confirmedSlot, setConfirmedSlot] = useState<string | null>(null);

  const selectedDish = dishes.find((d) => d.id === selectedDishId) || dishes[0];
  const finalWindow = customTime.trim() ? customTime.trim() : selectedWindow;

  const handleConfirmSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDish) return;

    const locationNote = `${scheduleDay} · ${finalWindow}`;

    onScheduleOrder(
      {
        id: `sched-${selectedDish.id}-${scheduleDay}-${finalWindow}`,
        sourceType: 'scheduled',
        title: `${selectedDish.name} (${scheduleDay} ${finalWindow})`,
        vendor: selectedDish.restaurant,
        unitPrice: selectedDish.dropPrice,
        regularUnitPrice: selectedDish.regularPrice,
        quantity: 1,
        fulfillment: 'App Delivery',
        pickupWindow: locationNote,
        imageUrl: selectedDish.imageUrl,
      },
      notifyReady
    );

    setConfirmedSlot(locationNote);
  };

  return (
    <section
      id="schedule"
      className="bg-[#150F0C] text-[#FAF7F2] py-20 border-t border-white/10"
    >
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#E89B6C] font-medium mb-2">
              <CalendarClock className="w-4 h-4" />
              <span>Schedule Order · Zero Hurry</span>
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF7F2]"
              style={{ textWrap: 'balance' }}
            >
              Order Now. Feast Later.
            </h2>
            <p className="text-sm sm:text-base text-[#B5A99B] max-w-2xl mt-2">
              Spotted a dish you want before your evening hustle? Pick your food right now, select
              your exact available delivery timing for later today or tomorrow, and get notified the
              second it is ready.
            </p>
          </div>

          <div className="bg-[#1C1410] border border-white/15 rounded-2xl px-4 py-3 text-xs text-[#D8CEC2] shrink-0">
            <p className="font-semibold text-[#FAF7F2]">Kitchens Prep Just Before Your Slot</p>
            <p className="text-[11px] text-[#9E9185] mt-0.5">
              Never cold, never late — timed around your schedule.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleConfirmSchedule}
          className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start"
        >
          {/* Left: Dish Picker + Ready Notification Toggle */}
          <div className="lg:col-span-5 bg-[#FAF7F2] text-[#1A1310] rounded-3xl p-6 shadow-2xl space-y-5">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#8E532E] font-semibold">
                Step 1 · Select What You Want to Eat
              </p>
              <h3 className="font-display text-xl font-semibold mt-0.5">
                Pick a Dish to Lock Pricing Now
              </h3>
            </div>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {dishes.slice(0, 6).map((dish) => {
                const picked = dish.id === selectedDish?.id;
                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => setSelectedDishId(dish.id)}
                    className={`w-full text-left p-2.5 rounded-2xl border flex items-center gap-3 transition-colors cursor-pointer ${
                      picked
                        ? 'bg-[#1C1410] text-[#FAF7F2] border-[#1C1410]'
                        : 'bg-[#F2ECE3] text-[#1A1310] border-black/10 hover:border-[#C86832]'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                      <DishImage
                        src={dish.imageUrl}
                        alt={dish.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{dish.name}</p>
                      <p
                        className={`text-[11px] truncate ${
                          picked ? 'text-[#D8CEC2]' : 'text-[#594E45]'
                        }`}
                      >
                        {dish.restaurant}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-sm font-semibold text-[#C86832] shrink-0">
                      ₹{dish.dropPrice}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Order-Ready Notification Toggle */}
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F2ECE3] border border-black/10 p-4">
              <div className="flex items-center gap-2.5">
                {notifyReady ? (
                  <BellRing className="w-4 h-4 text-[#C86832] shrink-0" />
                ) : (
                  <Bell className="w-4 h-4 text-[#7A6F64] shrink-0" />
                )}
                <div className="text-xs">
                  <p className="font-semibold text-[#1A1310]">Notify Me When Order Is Ready</p>
                  <p className="text-[#594E45]">
                    Instant alert when dispatched to your selected slot
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotifyReady((n) => !n)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  notifyReady ? 'bg-[#C86832] text-white' : 'bg-white text-[#594E45]'
                }`}
              >
                {notifyReady ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Right: Time Slots Selection & Confirm Schedule Order */}
          <div className="lg:col-span-7 bg-[#1C1410] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs uppercase tracking-[0.16em] text-[#E89B6C] font-semibold">
                  Step 2 · Choose Your Available Time Slot
                </p>
                <div className="inline-flex rounded-full bg-white/10 p-1 text-xs">
                  {(['Today', 'Tomorrow'] as const).map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setScheduleDay(day)}
                      className={`px-3.5 py-1 rounded-full font-medium cursor-pointer transition-colors ${
                        scheduleDay === day
                          ? 'bg-[#C86832] text-white'
                          : 'text-[#D8CEC2] hover:text-white'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {TIME_WINDOWS.map((slot) => {
                  const active = !customTime.trim() && selectedWindow === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        setSelectedWindow(slot);
                        setCustomTime('');
                      }}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-mono-tabular font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C86832] border-[#E89B6C] text-white'
                          : 'bg-[#150F0C] border-white/15 text-[#D8CEC2] hover:border-[#C86832]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
                <input
                  type="text"
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                  placeholder="Custom e.g. 6:15 PM"
                  aria-label="Custom delivery time window"
                  className="px-3 py-2.5 rounded-xl bg-[#150F0C] border border-white/15 text-xs text-[#FAF7F2] placeholder:text-[#7A6F64] focus:outline-none focus:border-[#C86832]"
                />
              </div>
            </div>

            {selectedDish && (
              <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-[#D8CEC2]">
                  <p>
                    Scheduled For:{' '}
                    <strong className="text-[#FAF7F2] font-mono-tabular">
                      {scheduleDay} · {finalWindow}
                    </strong>
                  </p>
                  <p className="text-[#9E9185] mt-0.5">
                    {selectedDish.name} · ₹{selectedDish.dropPrice}
                  </p>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Schedule Order · ₹{selectedDish.dropPrice}</span>
                </button>
              </div>
            )}

            {confirmedSlot && (
              <div className="rounded-2xl bg-[#C86832]/20 border border-[#E89B6C] p-3.5 flex items-center gap-2.5 text-xs text-[#FAF7F2]">
                <CheckCircle2 className="w-4 h-4 text-[#E89B6C] shrink-0" />
                <span>
                  Schedule Order Confirmed! Reserved in your Order Bag for{' '}
                  <strong>{confirmedSlot}</strong>.
                </span>
              </div>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
