import { useState } from 'react';
import { History, Plus, Receipt, UserPlus, Users, X } from 'lucide-react';
import type { CartItem } from '../types/index.ts';

interface SplitBillModalProps {
  isOpen: boolean;
  items: CartItem[];
  charityDiscountPct: number;
  tokenDiscountPct: number;
  onClose: () => void;
  onConfirmSplitAndPay: (payload: {
    mode: 'even' | 'by_item';
    totalAmount: number;
    discountApplied: number;
    userShareAmount: number;
    participants: {
      id: string;
      name: string;
      amount: number;
      paid: boolean;
      assignedItems: string[];
    }[];
  }) => Promise<void>;
}

interface FriendMember {
  id: string;
  name: string;
}

const INITIAL_PREVIOUS_FRIENDS = ['Aarav', 'Meera', 'Rohan', 'Ananya', 'Kabir', 'Riya'];

export function SplitBillModal({
  isOpen,
  items,
  charityDiscountPct,
  tokenDiscountPct,
  onClose,
  onConfirmSplitAndPay,
}: SplitBillModalProps) {
  const [splitMode, setSplitMode] = useState<'even' | 'by_item'>('by_item');
  const [friends, setFriends] = useState<FriendMember[]>([{ id: 'f-you', name: 'You' }]);
  const [previousFriends, setPreviousFriends] = useState<string[]>(INITIAL_PREVIOUS_FRIENDS);
  const [newFriendName, setNewFriendName] = useState('');
  const [itemAssignments, setItemAssignments] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalDiscountPct = Math.min(60, charityDiscountPct + tokenDiscountPct);
  const discountAmount = Math.round((subtotal * totalDiscountPct) / 100);
  const netTotal = Math.max(0, subtotal - discountAmount);

  const addFriendByName = (rawName: string) => {
    const trimmed = rawName.trim();
    if (!trimmed) return;
    const alreadyInList = friends.some(
      (f) => f.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (!alreadyInList) {
      setFriends((prev) => [...prev, { id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, name: trimmed }]);
    }
    if (!previousFriends.some((p) => p.toLowerCase() === trimmed.toLowerCase())) {
      setPreviousFriends((prev) => [trimmed, ...prev]);
    }
  };

  const handleAddFriendForm = (e: React.FormEvent) => {
    e.preventDefault();
    addFriendByName(newFriendName);
    setNewFriendName('');
  };

  const removeFriend = (id: string) => {
    if (friends.length <= 1) return;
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

  const computedShares = friends.map((friend, index) => {
    if (splitMode === 'even') {
      const baseShare = Math.floor(netTotal / friends.length);
      const remainder = netTotal - baseShare * friends.length;
      const amount = baseShare + (index === 0 ? remainder : 0);
      return {
        id: friend.id,
        name: friend.name,
        amount,
        paid: false,
        assignedItems: items.map((i) => `${i.quantity}x ${i.title} (Even)`),
      };
    }

    let rawSum = 0;
    const assignedLabels: string[] = [];
    items.forEach((item, itemIdx) => {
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
      paid: false,
      assignedItems: assignedLabels,
    };
  });

  const userShare = computedShares[0]?.amount ?? netTotal;

  const handleFinalizeSplit = async () => {
    setSubmitting(true);
    try {
      await onConfirmSplitAndPay({
        mode: splitMode,
        totalAmount: netTotal,
        discountApplied: discountAmount,
        userShareAmount: userShare,
        participants: computedShares,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="split-modal-title"
    >
      <div
        className="w-full max-w-lg bg-white text-[#1A1310] rounded-[2rem] shadow-2xl border border-black/10 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-black/8 flex items-center justify-between bg-[#FAF5F7]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCE7F0] text-[#B83B6E] flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h3 id="split-modal-title" className="font-display text-lg font-semibold">
                Split Bill With Friends
              </h3>
              <p className="text-xs text-[#6B5E53]">
                {items.length} items · Net total ₹{netTotal}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close split bill dialog"
            className="w-9 h-9 rounded-full bg-white border border-black/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {/* 1. FIRST: Add People & Active New List */}
          <div className="border border-black/10 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#1A1310] inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#B83B6E]" />
                <span>Add People to Split ({friends.length})</span>
              </span>
              <span className="text-[11px] text-[#6B5E53]">New group list</span>
            </div>

            <form onSubmit={handleAddFriendForm} className="flex items-center gap-2">
              <input
                type="text"
                value={newFriendName}
                onChange={(e) => setNewFriendName(e.target.value)}
                placeholder="Type friend's name..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#F3EDF0] text-xs text-[#1A1310] placeholder:text-[#7A6F64] focus:outline-none focus:ring-1 focus:ring-[#B83B6E]"
              />
              <button
                type="submit"
                aria-label="Add friend"
                className="px-3.5 py-2 rounded-xl bg-[#1A1310] hover:bg-[#B83B6E] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>

            {/* Newly created active list above */}
            <div className="space-y-1.5">
              {computedShares.map((share, idx) => (
                <div
                  key={share.id}
                  className="flex items-center justify-between text-xs bg-[#FAF5F7] rounded-xl px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-[#1A1310]">{share.name}</span>
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => removeFriend(share.id)}
                        className="text-[11px] text-[#8C6A79] hover:text-red-700 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <span className="font-mono-tabular font-semibold text-[#1A1310]">
                    ₹{share.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 2. BELOW THAT: Previously Added Persons (click to directly add into new list above) */}
          <div className="bg-[#FAF5F7] border border-black/8 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A1310]">
                <History className="w-3.5 h-3.5 text-[#B83B6E]" />
                <span>Previously Added Friends</span>
              </span>
              <span className="text-[11px] text-[#6B5E53]">Tap to add above</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {previousFriends.map((prevName) => {
                const alreadyAdded = friends.some(
                  (f) => f.name.toLowerCase() === prevName.toLowerCase()
                );
                return (
                  <button
                    key={prevName}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => addFriendByName(prevName)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      alreadyAdded
                        ? 'bg-[#E7DCE2] text-[#8C6A79] cursor-default'
                        : 'bg-white border border-black/12 hover:border-[#B83B6E] text-[#1A1310]'
                    }`}
                  >
                    <Plus className="w-3 h-3 text-[#B83B6E]" />
                    <span>{prevName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Split Mode Switcher & Order Items */}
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

          <div className="border border-black/10 rounded-2xl p-4 space-y-3 max-h-48 overflow-y-auto">
            <p className="text-xs font-semibold text-[#6B5E53]">Order Items</p>
            {items.map((item, idx) => {
              const assignees =
                itemAssignments[item.id] && itemAssignments[item.id].length > 0
                  ? itemAssignments[item.id]
                  : [friends[idx % friends.length].id];

              return (
                <div
                  key={item.id}
                  className="space-y-1.5 pb-2.5 border-b border-black/5 last:border-0 last:pb-0"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#1A1310] truncate pr-2">
                      <span className="text-[#B83B6E] font-semibold mr-1">{item.quantity}x</span>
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
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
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
        </div>

        <div className="p-5 bg-[#FAF5F7] border-t border-black/10 space-y-2">
          <button
            type="button"
            disabled={submitting}
            onClick={handleFinalizeSplit}
            className="w-full py-3.5 rounded-full bg-[#B83B6E] hover:bg-[#9E2E5C] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? 'Preparing Payment...'
              : `Send Requests & Pay Your Share (₹${userShare})`}
          </button>
        </div>
      </div>
    </div>
  );
}
