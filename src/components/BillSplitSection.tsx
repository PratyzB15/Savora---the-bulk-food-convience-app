import { useState } from 'react';
import { Check, ChevronLeft, Plus, Receipt, UserPlus, Users, X } from 'lucide-react';
import type { CartItem, GroupSplitRecord } from '../types/index.ts';

interface BillSplitSectionProps {
  cartItems: CartItem[];
  discountPct: number;
  splits: GroupSplitRecord[];
  onCreateSplit: (payload: {
    mode: 'even' | 'by_item';
    totalAmount: number;
    discountApplied: number;
    participants: {
      id: string;
      name: string;
      amount: number;
      paid: boolean;
      assignedItems: string[];
    }[];
  }) => Promise<void>;
  onMarkPaid: (splitId: string, participantId: string) => Promise<void>;
}

interface FriendMember {
  id: string;
  name: string;
}

const DEFAULT_DEMO_ITEMS: CartItem[] = [
  {
    id: 'demo-karahi',
    sourceType: 'crowddrop',
    title: 'Smoked Chicken Karahi & Garlic Naan',
    vendor: 'Copper & Ember Kitchen',
    unitPrice: 215,
    regularUnitPrice: 360,
    quantity: 1,
    fulfillment: 'App Delivery',
    imageUrl: '/src/assets/images/dish_chicken_karahi_1796335898251.jpg',
  },
  {
    id: 'demo-burger',
    sourceType: 'crowddrop',
    title: 'Double Aged Cheddar Smash Burger',
    vendor: 'Brioche & Grill Co.',
    unitPrice: 189,
    regularUnitPrice: 320,
    quantity: 1,
    fulfillment: 'App Delivery',
    imageUrl: '/src/assets/images/dish_truffle_burger_1796335898170.jpg',
  },
  {
    id: 'demo-pastry',
    sourceType: 'surplus',
    title: 'Butter Croissants & Almond Tarts Box',
    vendor: 'Lune & Levain Bakery',
    unitPrice: 179,
    regularUnitPrice: 480,
    quantity: 1,
    fulfillment: 'Shop Pickup',
    imageUrl: '/src/assets/images/dish_artisan_pastries_1796335898701.jpg',
  },
];

export function BillSplitSection({
  cartItems,
  discountPct,
  splits,
  onCreateSplit,
  onMarkPaid,
}: BillSplitSectionProps) {
  const activeItems = cartItems.length > 0 ? cartItems : DEFAULT_DEMO_ITEMS;
  const isUsingDemo = cartItems.length === 0;

  const [splitMode, setSplitMode] = useState<'even' | 'by_item'>('by_item');
  const [friends, setFriends] = useState<FriendMember[]>([
    { id: 'f-1', name: 'Aarav (You)' },
    { id: 'f-2', name: 'Meera' },
    { id: 'f-3', name: 'Rohan' },
  ]);
  const [newFriendName, setNewFriendName] = useState('');
  const [itemAssignments, setItemAssignments] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  const subtotal = activeItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const netTotal = Math.max(0, subtotal - discountAmount);

  const addFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFriendName.trim();
    if (!trimmed) return;
    setFriends((prev) => [...prev, { id: `f-${Date.now()}`, name: trimmed }]);
    setNewFriendName('');
  };

  const removeFriend = (id: string) => {
    if (friends.length <= 2) return;
    setFriends((prev) => prev.filter((f) => f.id !== id));
  };

  const toggleItemForFriend = (itemId: string, friendId: string) => {
    setItemAssignments((prev) => {
      const current = prev[itemId] ?? [friends[0]?.id].filter(Boolean);
      const exists = current.includes(friendId);
      const updated = exists
        ? current.length > 1
          ? current.filter((id) => id !== friendId)
          : current
        : [...current, friendId];
      return { ...prev, [itemId]: updated };
    });
  };

  // Compute shares
  const computedShares = friends.map((friend, index) => {
    if (splitMode === 'even') {
      const baseShare = Math.floor(netTotal / friends.length);
      const remainder = netTotal - baseShare * friends.length;
      const amount = baseShare + (index === 0 ? remainder : 0);
      return {
        id: friend.id,
        name: friend.name,
        amount,
        paid: index === 0,
        assignedItems: activeItems.map((i) => `${i.quantity}x ${i.title} (Even)`),
      };
    }

    let rawSum = 0;
    const assignedLabels: string[] = [];
    activeItems.forEach((item, itemIdx) => {
      const assignees =
        itemAssignments[item.id] && itemAssignments[item.id].length > 0
          ? itemAssignments[item.id]
          : [friends[itemIdx % friends.length].id];
      if (assignees.includes(friend.id)) {
        rawSum += (item.unitPrice * item.quantity) / assignees.length;
        assignedLabels.push(`${item.quantity}x ${item.title}`);
      }
    });

    const discountMultiplier = subtotal > 0 ? netTotal / subtotal : 1;
    const finalAmount = Math.round(rawSum * discountMultiplier);

    return {
      id: friend.id,
      name: friend.name,
      amount: finalAmount,
      paid: index === 0,
      assignedItems: assignedLabels,
    };
  });

  const handleLaunchSplit = async () => {
    setSubmitting(true);
    try {
      await onCreateSplit({
        mode: splitMode,
        totalAmount: netTotal,
        discountApplied: discountAmount,
        participants: computedShares,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const latestSplit = splits[0];

  return (
    <section
      id="billsplit"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_top_right,#43112A_0%,#1F0B14_48%,#150F0C_100%)] text-[#FAF7F2] py-20"
    >
      <div className="max-w-[1240px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Editorial Pitch (matching the attached Bill Split poster) */}
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#F493BA]">
            04. Group Checkout
          </p>

          <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight">
            <span className="text-[#F493BA]">Bill</span>{' '}
            <span className="text-white">Split</span>
          </h2>

          <p className="text-base sm:text-lg text-[#EBDCE3] leading-relaxed">
            Group orders split by item or evenly. Everyone pays their share separately right inside
            Savora.
          </p>

          <ul className="space-y-3 text-base font-medium text-[#F493BA]">
            <li className="flex items-center gap-3">
              <X className="w-5 h-5 text-white shrink-0" />
              <span>No more &ldquo;Who owes what?&rdquo;</span>
            </li>
            <li className="flex items-center gap-3">
              <X className="w-5 h-5 text-white shrink-0" />
              <span>No payment chasing after dinner.</span>
            </li>
          </ul>

          <div className="inline-block border border-white/40 bg-white/5 rounded-xl px-5 py-3 text-lg font-semibold text-white">
            Just order and done.
          </div>

          {/* Active Split Tracker */}
          {latestSplit && (
            <div className="bg-black/30 border border-white/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#EBDCE3]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Receipt className="w-3.5 h-3.5 text-[#F493BA]" />
                  <span>Active Group Split · {latestSplit.createdAt}</span>
                </span>
                <span className="font-mono-tabular font-semibold">₹{latestSplit.totalAmount}</span>
              </div>

              <div className="space-y-2">
                {latestSplit.participants.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between text-sm bg-white/5 rounded-xl px-3.5 py-2.5"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-medium text-white truncate">{p.name}</p>
                      <p className="text-[11px] text-[#CBB8C1] truncate">
                        {p.assignedItems.length > 0
                          ? p.assignedItems.join(', ')
                          : 'Even group share'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono-tabular font-semibold text-white">
                        ₹{p.amount}
                      </span>
                      {p.paid ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F493BA]">
                          <Check className="w-3.5 h-3.5" /> Paid
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onMarkPaid(latestSplit.id, p.id)}
                          className="px-3 py-1 rounded-full bg-[#F493BA] hover:bg-[#e57da7] text-[#1C0A13] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Pay In-App
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Interactive Phone Card (matching the Split Bill mobile UI in image 1) */}
        <div className="lg:col-span-7 flex justify-center lg:justify-end">
          <div className="w-full max-w-[430px] bg-white text-[#1A1310] rounded-[2.25rem] border-[6px] border-[#2A2428] shadow-[0_30px_80px_rgba(0,0,0,0.6)] overflow-hidden">
            {/* Phone Header */}
            <div className="px-5 pt-5 pb-3 border-b border-black/8 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A1310]">
                <ChevronLeft className="w-4 h-4" />
                <span>Split Bill</span>
              </span>
              <span className="text-[11px] font-medium text-[#8C6A79]">
                {isUsingDemo ? 'Sample Group Order' : 'Your Order Bag'}
              </span>
            </div>

            <div className="p-5 space-y-4">
              {/* Vendor Summary Pill-free Card */}
              <div className="flex items-center justify-between bg-[#FAF5F7] border border-[#F493BA]/35 rounded-2xl p-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FCE7F0] text-[#B83B6E] flex items-center justify-center">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1A1310]">
                      {activeItems[0]?.vendor ?? 'Campus Kitchen'}
                    </p>
                    <p className="text-xs text-[#6B5E53]">
                      {activeItems.length} items · {friends.length} people
                    </p>
                  </div>
                </div>
                <div className="text-right font-mono-tabular">
                  <p className="text-base font-semibold text-[#1A1310]">₹{netTotal}</p>
                  {discountAmount > 0 && (
                    <p className="text-[11px] text-[#B83B6E]">-₹{discountAmount} charity perk</p>
                  )}
                </div>
              </div>

              {/* Split Mode Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F3EDF0] rounded-xl">
                <button
                  type="button"
                  onClick={() => setSplitMode('by_item')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    splitMode === 'by_item'
                      ? 'bg-white text-[#1A1310] shadow-sm'
                      : 'text-[#6B5E53] hover:text-[#1A1310]'
                  }`}
                >
                  Split by Item
                </button>
                <button
                  type="button"
                  onClick={() => setSplitMode('even')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    splitMode === 'even'
                      ? 'bg-white text-[#1A1310] shadow-sm'
                      : 'text-[#6B5E53] hover:text-[#1A1310]'
                  }`}
                >
                  Split Evenly
                </button>
              </div>

              {/* Items List */}
              <div className="border border-black/10 rounded-2xl p-3.5 space-y-3 max-h-56 overflow-y-auto">
                <p className="text-xs font-semibold text-[#6B5E53]">Items</p>
                {activeItems.map((item, idx) => {
                  const assignees =
                    itemAssignments[item.id] && itemAssignments[item.id].length > 0
                      ? itemAssignments[item.id]
                      : [friends[idx % friends.length].id];

                  return (
                    <div key={item.id} className="space-y-1.5 pb-2.5 border-b border-black/5 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#1A1310] truncate pr-2">
                          <span className="text-[#B83B6E] font-semibold mr-1">
                            {item.quantity}x
                          </span>
                          {item.title}
                        </span>
                        <span className="font-mono-tabular font-semibold text-[#1A1310] shrink-0">
                          ₹{item.unitPrice * item.quantity}
                        </span>
                      </div>

                      {splitMode === 'by_item' && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {friends.map((f) => {
                            const selected = assignees.includes(f.id);
                            return (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => toggleItemForFriend(item.id, f.id)}
                                className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[#B83B6E] text-white'
                                    : 'bg-[#F3EDF0] text-[#594E45] hover:bg-[#E7DCE2]'
                                }`}
                              >
                                {f.name.split(' ')[0]}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* How many people? / Add People */}
              <div className="border border-black/10 rounded-2xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1A1310] inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#B83B6E]" />
                    <span>How many people? ({friends.length})</span>
                  </span>
                  <span className="text-[11px] text-[#6B5E53]">Tap name to remove</span>
                </div>

                <div className="space-y-1.5">
                  {computedShares.map((share, idx) => (
                    <div
                      key={share.id}
                      className="flex items-center justify-between text-xs bg-[#FAF5F7] rounded-xl px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() => idx > 0 && removeFriend(share.id)}
                        className="font-medium text-[#1A1310] hover:text-[#B83B6E] text-left cursor-pointer"
                      >
                        {share.name}
                      </button>
                      <span className="font-mono-tabular font-semibold text-[#1A1310]">
                        ₹{share.amount}
                      </span>
                    </div>
                  ))}
                </div>

                <form onSubmit={addFriend} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newFriendName}
                    onChange={(e) => setNewFriendName(e.target.value)}
                    placeholder="Add friend's name..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#F3EDF0] text-xs text-[#1A1310] placeholder:text-[#7A6F64] focus:outline-none focus:ring-1 focus:ring-[#B83B6E]"
                  />
                  <button
                    type="submit"
                    aria-label="Add person to bill split"
                    className="px-3 py-2 rounded-xl bg-[#1A1310] hover:bg-[#B83B6E] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <Plus className="w-3 h-3" />
                  </button>
                </form>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleLaunchSplit}
                className="w-full py-3 rounded-full bg-[#B83B6E] hover:bg-[#9E2E5C] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? 'Sending In-App Split...'
                  : 'Send Separate In-App Payment Requests'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
