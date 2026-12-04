import type {
  CrowdDropItem,
  SurplusItem,
  SurpriseBag,
  NgoPartner,
  NgoKitchenOption,
  GroupSplitRecord,
  DishCategory,
  TokenKind,
  TokenSticker,
  TiffinVendor,
} from '../types/index.ts';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || ''
).replace(/\/+$/, '');

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data as T;
}

export const api = {
  getCrowdDrops: () => requestJson<{ items: CrowdDropItem[] }>('/api/crowddrops'),

  createCrowdDrop: (payload: {
    name: string;
    restaurant: string;
    campusZone: string;
    category: DishCategory;
    regularPrice: number;
    dropPrice: number;
    targetCount: number;
    pickupWindow: string;
    description: string;
  }) =>
    requestJson<{ item: CrowdDropItem }>('/api/crowddrops', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  joinCrowdDrop: (id: string) =>
    requestJson<{ item: CrowdDropItem }>(`/api/crowddrops/${id}/join`, {
      method: 'POST',
    }),

  getSurplus: () =>
    requestJson<{ items: SurplusItem[]; surpriseBags: SurpriseBag[] }>('/api/surplus'),

  createSurplus: (payload: {
    name: string;
    bakeryName: string;
    area: string;
    originalPrice: number;
    discountedPrice: number;
    quantityLeft: number;
    pickupWindow: string;
    consumeBy: string;
    description: string;
  }) =>
    requestJson<{ item: SurplusItem }>('/api/surplus', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  reserveSurplus: (id: string, quantity = 1) =>
    requestJson<{ item: SurplusItem }>(`/api/surplus/${id}/reserve`, {
      method: 'POST',
      body: JSON.stringify({ quantity }),
    }),

  orderSurpriseBag: (id: string) =>
    requestJson<{ bag: SurpriseBag }>(`/api/surprise-bags/${id}/order`, {
      method: 'POST',
    }),

  getCharityPartners: () => requestJson<{ partners: NgoPartner[] }>('/api/charity'),

  sponsorCharityBulk: (ngoId: string, kitchenId: string, mealCount: number) =>
    requestJson<{
      partner: NgoPartner;
      kitchen: NgoKitchenOption;
      mealCount: number;
      totalContribution: number;
      unlockedDiscountPct: number;
    }>('/api/charity/order', {
      method: 'POST',
      body: JSON.stringify({ ngoId, kitchenId, mealCount }),
    }),

  getTiffins: () => requestJson<{ vendors: TiffinVendor[] }>('/api/tiffin'),

  getSplits: () => requestJson<{ splits: GroupSplitRecord[] }>('/api/splits'),

  createSplit: (payload: {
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
  }) =>
    requestJson<{ split: GroupSplitRecord }>('/api/splits', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  markSplitPaid: (splitId: string, participantId: string) =>
    requestJson<{ split: GroupSplitRecord }>(`/api/splits/${splitId}/pay`, {
      method: 'POST',
      body: JSON.stringify({ participantId }),
    }),

  getTokens: () =>
    requestJson<{
      tokens: TokenSticker[];
      totalPoints: number;
      unlockedDiscountPct: number;
      freeDessertUnlocked: boolean;
      freeDessertName: string | null;
    }>('/api/tokens'),

  earnToken: (kind: TokenKind, sourceLabel: string) =>
    requestJson<{
      token: TokenSticker;
      tokens: TokenSticker[];
      totalPoints: number;
      unlockedDiscountPct: number;
      freeDessertUnlocked: boolean;
      freeDessertName: string | null;
    }>('/api/tokens/earn', {
      method: 'POST',
      body: JSON.stringify({ kind, sourceLabel }),
    }),

  resetTokens: () =>
    requestJson<{
      tokens: TokenSticker[];
      totalPoints: number;
      unlockedDiscountPct: number;
      freeDessertUnlocked: boolean;
      freeDessertName: string | null;
    }>('/api/tokens/reset', {
      method: 'POST',
    }),

  sendOtp: (name: string, phone: string) =>
    requestJson<{ sent: boolean; demoOtp: string }>('/api/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ name, phone }),
    }),

  verifyOtp: (phone: string, otp: string) =>
    requestJson<{ verified: boolean }>('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    }),
};
