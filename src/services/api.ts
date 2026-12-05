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
  GymMealItem,
  FestivalCollection,
  OrderRecoveryScenario,
  PickupLocker,
} from '../types/index.ts';



async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...options,
    });
    const rawText = await response.text();
    let data: Record<string, unknown> = {};
    if (rawText) {
      try {
        data = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        if (!response.ok) {
          throw new Error(`Server returned HTTP ${response.status}. Please check API route availability.`);
        }
        throw new Error('Unexpected non-JSON response from server.');
      }
    }
    if (!response.ok) {
      throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${response.status})`);
    }
    return data as T;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('Chef Savora took too long to respond. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

let latestTokens: TokenSticker[] = [];
let latestSplits: GroupSplitRecord[] = [];

export const api = {
  getCrowdDrops: () => requestJson<{ items: CrowdDropItem[] }>('/api/crowddrops'),

  getExtras: () =>
    requestJson<{
      gymMeals: GymMealItem[];
      festivalCollections: FestivalCollection[];
      recoveryScenarios: OrderRecoveryScenario[];
      pickupLockers: PickupLocker[];
    }>('/api/extras'),

  askChefSavora: (payload: {
    mood?: string;
    craving?: string;
    cuisine?: string;
    message?: string;
    history?: { role: 'user' | 'assistant'; text: string }[];
  }) =>
    requestJson<{
      reply: string;
      recommendedIds: string[];
      followUpQuestion: string | null;
    }>('/api/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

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

  getSplits: async () => {
    const res = await requestJson<{ splits: GroupSplitRecord[] }>('/api/splits');
    latestSplits = res.splits;
    return res;
  },

  createSplit: async (payload: {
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
  }) => {
    const res = await requestJson<{ split: GroupSplitRecord }>('/api/splits', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    latestSplits = [res.split, ...latestSplits];
    return res;
  },

  markSplitPaid: async (splitId: string, participantId: string) => {
    const knownSplit = latestSplits.find((s) => s.id === splitId);
    const res = await requestJson<{ split: GroupSplitRecord }>(`/api/splits/${splitId}/pay`, {
      method: 'POST',
      body: JSON.stringify({ participantId, knownSplit }),
    });
    latestSplits = latestSplits.map((s) => (s.id === splitId ? res.split : s));
    return res;
  },

  getTokens: async () => {
    const res = await requestJson<{
      tokens: TokenSticker[];
      totalPoints: number;
      unlockedDiscountPct: number;
      freeDessertUnlocked: boolean;
      freeDessertName: string | null;
    }>('/api/tokens');
    latestTokens = res.tokens;
    return res;
  },

  earnToken: async (kind: TokenKind, sourceLabel: string) => {
    const res = await requestJson<{
      token: TokenSticker;
      tokens: TokenSticker[];
      totalPoints: number;
      unlockedDiscountPct: number;
      freeDessertUnlocked: boolean;
      freeDessertName: string | null;
    }>('/api/tokens/earn', {
      method: 'POST',
      body: JSON.stringify({ kind, sourceLabel, knownTokens: latestTokens }),
    });
    latestTokens = res.tokens;
    return res;
  },

  resetTokens: async () => {
    const res = await requestJson<{
      tokens: TokenSticker[];
      totalPoints: number;
      unlockedDiscountPct: number;
      freeDessertUnlocked: boolean;
      freeDessertName: string | null;
    }>('/api/tokens/reset', {
      method: 'POST',
    });
    latestTokens = res.tokens;
    return res;
  },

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

