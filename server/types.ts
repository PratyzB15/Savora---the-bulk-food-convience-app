export type DishCategory = 'Mains' | 'Biryani & Bowls' | 'Bakery & Snacks';

export type PriceBracketFilter = 'all' | 'under100' | 'under250' | 'under500';
export type RatingSortOrder = 'featured' | 'highest' | 'lowest';

export interface IngredientNote {
  name: string;
  origin: string;
}

export interface AllergenAlternative {
  id: string;
  label: string;
  replaces: string;
  extraPrice: number;
}

export interface CrowdDropItem {
  id: string;
  name: string;
  restaurant: string;
  campusZone: string;
  category: DishCategory;
  description: string;
  imageUrl: string;
  regularPrice: number;
  dropPrice: number;
  targetCount: number;
  currentCount: number;
  pickupWindow: string;
  rating: number;
  prepTime: string;
  calories: number;
  ingredients: IngredientNote[];
  allergens: string[];
  allergenAlternatives: AllergenAlternative[];
  joinedByUser?: boolean;
}

export interface SurplusItem {
  id: string;
  name: string;
  bakeryName: string;
  area: string;
  description: string;
  imageUrl: string;
  originalPrice: number;
  discountedPrice: number;
  quantityLeft: number;
  pickupWindow: string;
  consumeBy: string;
  fulfillment: ('Shop Pickup' | 'App Delivery')[];
  rating?: number;
}

export interface SurpriseBag {
  id: string;
  title: string;
  tierLabel: string;
  partnerName: string;
  area: string;
  price: number;
  estimatedValue: number;
  pickupWindow: string;
  consumeBy: string;
  remaining: number;
  imageUrl: string;
  hintCategory: string;
  revealedItems: string[];
}

export interface NgoKitchenOption {
  id: string;
  name: string;
  rating: number;
  subsidizedRatePerMeal: number;
  standardMealValue: number;
  specialty: string;
}

export interface NgoPartner {
  id: string;
  name: string;
  type: 'Orphanage' | 'NGO Kitchen' | 'Youth Shelter';
  location: string;
  residentsCount: number;
  mealsNeededToday: number;
  mealsFundedToday: number;
  kitchenPartner: string;
  subsidizedRatePerMeal: number;
  standardMealValue: number;
  consumerDiscountPct: number;
  imageUrl: string;
  kitchens: NgoKitchenOption[];
}

export interface CartItem {
  id: string;
  sourceType:
    | 'crowddrop'
    | 'surplus'
    | 'surprise'
    | 'charity'
    | 'gym'
    | 'festival'
    | 'recovery'
    | 'scheduled';
  title: string;
  vendor: string;
  unitPrice: number;
  regularUnitPrice: number;
  festiveUnitPrice?: number;
  quantity: number;
  fulfillment: 'Shop Pickup' | 'App Delivery' | 'NGO Direct Dispatch';
  pickupWindow?: string;
  consumeBy?: string;
  imageUrl: string;
}

export interface SplitParticipant {
  id: string;
  name: string;
  handle: string;
  paid: boolean;
}

export interface GroupSplitRecord {
  id: string;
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
  createdAt: string;
}

export type TokenKind = 'bronze' | 'silver' | 'gold';

export interface TokenSticker {
  id: string;
  kind: TokenKind;
  points: number;
  sourceLabel: string;
  earnedAt: string;
}

export type PaymentMethod = 'UPI' | 'Net Banking' | 'Card' | 'COD';

export interface ReceiptData {
  receiptNumber: string;
  createdAt: string;
  paymentMethod: PaymentMethod;
  paymentDetail: string;
  items: {
    title: string;
    quantity: number;
    regularTotal: number;
    paidTotal: number;
  }[];
  actualPrice: number;
  batchSavings: number;
  charityDiscountAmount: number;
  tokenDiscountAmount: number;
  festivalDiscountAmount?: number;
  gameDiscountAmount?: number;
  freeDessertName?: string | null;
  totalDiscountReceived: number;
  requiredToPay: number;
  isPaidNow: boolean;
}

export interface TiffinDayMenu {
  day: string;
  isVegOnly: boolean;
  vegNote?: string;
  lunch: string;
  dinner: string;
}

export interface TiffinVendor {
  id: string;
  name: string;
  area: string;
  rating: number;
  tagline: string;
  vegDaysLabel: string;
  weeklyLunchOrDinnerPrice: number;
  weeklyBothPrice: number;
  monthlyLunchOrDinnerPrice: number;
  monthlyBothPrice: number;
  imageUrl: string;
  weeklyMenu: TiffinDayMenu[];
}

export interface UserProfile {
  name: string;
  phone: string;
  verified: boolean;
  location: string;
}

export type GymMealCategory = 'Protein Bowls' | 'Protein Milkshakes' | 'Low-Cal Salads';

export interface GymMealItem {
  id: string;
  name: string;
  cafe: string;
  category: GymMealCategory;
  description: string;
  imageUrl: string;
  regularPrice: number;
  price: number;
  proteinGrams: number;
  calories: number;
  carbsGrams: number;
  fatGrams: number;
  rating: number;
  prepTime: string;
  badges: string[];
}

export interface FestivalDish {
  id: string;
  name: string;
  vendor: string;
  regionTag: string;
  description: string;
  imageUrl: string;
  regularPrice: number;
  festivePrice: number;
  rating: number;
  dietaryTag: 'Pure Veg' | 'Festive Special';
}

export interface FestivalCollection {
  id: string;
  festivalName: string;
  seasonLabel: string;
  calendarDates: string[];
  displayDateLabel: string;
  traditionalFoodsList: string[];
  festiveDiscountPct: number;
  greetingLine: string;
  dishes: FestivalDish[];
}

export interface RecoveryAlternative {
  id: string;
  restaurant: string;
  dishName: string;
  price: number;
  etaMinutes: number;
  portionLabel: string;
  distanceKm: number;
  rating: number;
  matchScore: number;
  imageUrl: string;
}

export interface OrderRecoveryScenario {
  id: string;
  originalOrderTime: string;
  cancelledAfterMinutes: number;
  originalRestaurant: string;
  originalDish: string;
  originalAmountPaid: number;
  paymentMethodLabel: string;
  originalPortion: string;
  cancellationReason: string;
  alternatives: RecoveryAlternative[];
}

export interface PickupLocker {
  id: string;
  name: string;
  walkingMinutes: number;
  nearBuilding: string;
  hotBoxAvailable: boolean;
}
