'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, Star, X } from 'lucide-react';
import { api } from './services/api.ts';
import type {
  AllergenAlternative,
  CartItem,
  CrowdDropItem,
  DishCategory,
  FestivalCollection,
  FestivalDish,
  GroupSplitRecord,
  GymMealItem,
  NgoKitchenOption,
  NgoPartner,
  OrderRecoveryScenario,
  PickupLocker,
  PriceBracketFilter,
  RatingSortOrder,
  ReceiptData,
  RecoveryAlternative,
  SurplusItem,
  SurpriseBag,
  TiffinVendor,
  TokenKind,
  TokenSticker,
  UserProfile,
} from './types/index.ts';
import { Navbar } from './components/Navbar.tsx';
import { HeroSemicircle } from './components/HeroSemicircle.tsx';
import { FestivalSpecialsSection } from './components/FestivalSpecialsSection.tsx';
import { CrowdDropSection } from './components/CrowdDropSection.tsx';
import { GymProteinSection } from './components/GymProteinSection.tsx';
import { SurplusRescueSection } from './components/SurplusRescueSection.tsx';
import { OrderRecoverySection } from './components/OrderRecoverySection.tsx';
import { ScheduledOrderSection } from './components/ScheduledOrderSection.tsx';
import { FoodArcadeModal } from './components/FoodArcadeModal.tsx';
import { CharityBulkSection } from './components/CharityBulkSection.tsx';
import { TiffinDabbaSection } from './components/TiffinDabbaSection.tsx';
import { BillSplitSection } from './components/BillSplitSection.tsx';
import { DishDetailModal } from './components/DishDetailModal.tsx';
import { OrderBagDrawer } from './components/OrderBagDrawer.tsx';
import { SplitBillModal } from './components/SplitBillModal.tsx';
import { PaymentGatewayView } from './components/PaymentGatewayView.tsx';
import { ReceiptRollDown } from './components/ReceiptRollDown.tsx';
import { TokenStickerModal } from './components/TokenStickerModal.tsx';
import { SignUpLocationModal } from './components/SignUpLocationModal.tsx';
import { AnimeChefChatbot } from './components/AnimeChefChatbot.tsx';
import { DishImage } from './components/DishImage.tsx';
import { Footer } from './components/Footer.tsx';

function matchesPriceBracket(price: number, filter: PriceBracketFilter): boolean {
  if (filter === 'under100') return price <= 100;
  if (filter === 'under250') return price <= 250;
  if (filter === 'under500') return price <= 500;
  return true;
}

export default function App() {
  const [crowdDrops, setCrowdDrops] = useState<CrowdDropItem[]>([]);
  const [surplusItems, setSurplusItems] = useState<SurplusItem[]>([]);
  const [surpriseBags, setSurpriseBags] = useState<SurpriseBag[]>([]);
  const [ngoPartners, setNgoPartners] = useState<NgoPartner[]>([]);
  const [tiffinVendors, setTiffinVendors] = useState<TiffinVendor[]>([]);
  const [splits, setSplits] = useState<GroupSplitRecord[]>([]);

  const [gymMeals, setGymMeals] = useState<GymMealItem[]>([]);
  const [festivalCollections, setFestivalCollections] = useState<FestivalCollection[]>([]);
  const [recoveryScenarios, setRecoveryScenarios] = useState<OrderRecoveryScenario[]>([]);
  const [pickupLockers, setPickupLockers] = useState<PickupLocker[]>([]);

  const [tokens, setTokens] = useState<TokenSticker[]>([]);
  const [tokenPoints, setTokenPoints] = useState(0);
  const [tokenDiscountPct, setTokenDiscountPct] = useState(0);
  const [freeDessertUnlocked, setFreeDessertUnlocked] = useState(false);
  const [freeDessertName, setFreeDessertName] = useState<string | null>(null);
  const [lastTokenId, setLastTokenId] = useState<string | null>(null);
  const [tokenModalOpen, setTokenModalOpen] = useState(false);

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [signUpOpen, setSignUpOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [charityDiscountPct, setCharityDiscountPct] = useState(0);
  const [festivalDiscountPct, setFestivalDiscountPct] = useState(0);
  const [arcadeWinStreak, setArcadeWinStreak] = useState(0);
  const [arcadeModalOpen, setArcadeModalOpen] = useState(false);

  const [priceFilter, setPriceFilter] = useState<PriceBracketFilter>('all');
  const [ratingSort, setRatingSort] = useState<RatingSortOrder>('featured');

  const [selectedDish, setSelectedDish] = useState<CrowdDropItem | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [splitModalOpen, setSplitModalOpen] = useState(false);

  const [checkoutPageOpen, setCheckoutPageOpen] = useState(false);
  const [splitShareForCheckout, setSplitShareForCheckout] = useState<number | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const arcadeDiscountPct = arcadeWinStreak >= 3 ? 20 : arcadeWinStreak >= 2 ? 10 : 0;

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3200);
  };

  useEffect(() => {
    let active = true;
    async function loadAll() {
      try {
        const [cdRes, surRes, charRes, tifRes, splitRes, tokRes, extRes] = await Promise.all([
          api.getCrowdDrops(),
          api.getSurplus(),
          api.getCharityPartners(),
          api.getTiffins(),
          api.getSplits(),
          api.getTokens(),
          api.getExtras(),
        ]);
        if (!active) return;
        setCrowdDrops(cdRes.items);
        setSurplusItems(surRes.items);
        setSurpriseBags(surRes.surpriseBags);
        setNgoPartners(charRes.partners);
        setTiffinVendors(tifRes.vendors);
        setSplits(splitRes.splits);
        setTokens(tokRes.tokens);
        setTokenPoints(tokRes.totalPoints);
        setTokenDiscountPct(tokRes.unlockedDiscountPct);
        setFreeDessertUnlocked(tokRes.freeDessertUnlocked);
        setFreeDessertName(tokRes.freeDessertName);
        setGymMeals(extRes.gymMeals);
        setFestivalCollections(extRes.festivalCollections);
        setRecoveryScenarios(extRes.recoveryScenarios);
        setPickupLockers(extRes.pickupLockers);
      } catch (err) {
        console.error('Failed to load initial Savora data:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const filteredCrowdDrops = useMemo(() => {
    const list = crowdDrops.filter((item) => matchesPriceBracket(item.dropPrice, priceFilter));
    if (ratingSort === 'highest') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    if (ratingSort === 'lowest') {
      return [...list].sort((a, b) => a.rating - b.rating);
    }
    return list;
  }, [crowdDrops, priceFilter, ratingSort]);

  const filteredGymMeals = useMemo(() => {
    const list = gymMeals.filter((item) => matchesPriceBracket(item.price, priceFilter));
    if (ratingSort === 'highest') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    if (ratingSort === 'lowest') {
      return [...list].sort((a, b) => a.rating - b.rating);
    }
    return list;
  }, [gymMeals, priceFilter, ratingSort]);

  const quickFilteredResults = useMemo(() => {
    if (priceFilter === 'all' && ratingSort === 'featured') return [];

    type UnifiedItem = {
      id: string;
      name: string;
      vendor: string;
      sectionLabel: string;
      price: number;
      regularPrice: number;
      rating: number;
      imageUrl: string;
      cartItem: CartItem;
    };

    const all: UnifiedItem[] = [
      ...crowdDrops.map((d) => ({
        id: d.id,
        name: d.name,
        vendor: d.restaurant,
        sectionLabel: 'CrowdDrop',
        price: d.dropPrice,
        regularPrice: d.regularPrice,
        rating: d.rating,
        imageUrl: d.imageUrl,
        cartItem: {
          id: d.id,
          sourceType: 'crowddrop' as const,
          title: d.name,
          vendor: d.restaurant,
          unitPrice: d.dropPrice,
          regularUnitPrice: d.regularPrice,
          quantity: 1,
          fulfillment: 'App Delivery' as const,
          pickupWindow: d.pickupWindow,
          imageUrl: d.imageUrl,
        },
      })),
      ...gymMeals.map((g) => ({
        id: g.id,
        name: g.name,
        vendor: g.cafe,
        sectionLabel: `${g.proteinGrams}g Protein`,
        price: g.price,
        regularPrice: g.regularPrice,
        rating: g.rating,
        imageUrl: g.imageUrl,
        cartItem: {
          id: g.id,
          sourceType: 'gym' as const,
          title: g.name,
          vendor: g.cafe,
          unitPrice: g.price,
          regularUnitPrice: g.regularPrice,
          quantity: 1,
          fulfillment: 'App Delivery' as const,
          imageUrl: g.imageUrl,
        },
      })),
      ...festivalCollections.flatMap((col) =>
        col.dishes.map((fd) => ({
          id: fd.id,
          name: fd.name,
          vendor: fd.vendor,
          sectionLabel: col.festivalName,
          price: fd.regularPrice,
          regularPrice: fd.regularPrice,
          rating: fd.rating,
          imageUrl: fd.imageUrl,
          cartItem: {
            id: fd.id,
            sourceType: 'festival' as const,
            title: fd.name,
            vendor: fd.vendor,
            unitPrice: fd.regularPrice,
            regularUnitPrice: fd.regularPrice,
            festiveUnitPrice: fd.festivePrice,
            quantity: 1,
            fulfillment: 'App Delivery' as const,
            imageUrl: fd.imageUrl,
          },
        }))
      ),
      ...surplusItems.map((s) => ({
        id: s.id,
        name: s.name,
        vendor: s.bakeryName,
        sectionLabel: 'Surplus Rescue',
        price: s.discountedPrice,
        regularPrice: s.originalPrice,
        rating: s.rating || 4.8,
        imageUrl: s.imageUrl,
        cartItem: {
          id: s.id,
          sourceType: 'surplus' as const,
          title: s.name,
          vendor: s.bakeryName,
          unitPrice: s.discountedPrice,
          regularUnitPrice: s.originalPrice,
          quantity: 1,
          fulfillment: 'App Delivery' as const,
          pickupWindow: s.pickupWindow,
          consumeBy: s.consumeBy,
          imageUrl: s.imageUrl,
        },
      })),
    ];

    const filtered = all.filter((item) => matchesPriceBracket(item.price, priceFilter));
    if (ratingSort === 'highest') {
      return [...filtered].sort((a, b) => b.rating - a.rating);
    }
    if (ratingSort === 'lowest') {
      return [...filtered].sort((a, b) => a.rating - b.rating);
    }
    return filtered.sort((a, b) => a.price - b.price);
  }, [crowdDrops, gymMeals, festivalCollections, surplusItems, priceFilter, ratingSort]);

  const addCartItem = (newItem: CartItem) => {
    setCart((prev) => {
      const existing = prev.find(
        (i) => i.id === newItem.id && i.fulfillment === newItem.fulfillment
      );
      if (existing) {
        return prev.map((i) => {
          if (i.id !== newItem.id || i.fulfillment !== newItem.fulfillment) return i;
          const nextQty = i.quantity + newItem.quantity;
          const nextUnitPrice =
            i.sourceType === 'festival' && i.festiveUnitPrice
              ? nextQty >= 3
                ? i.festiveUnitPrice
                : i.regularUnitPrice
              : i.unitPrice;
          return { ...i, quantity: nextQty, unitPrice: nextUnitPrice };
        });
      }
      return [...prev, newItem];
    });
    showToast(`Added ${newItem.quantity}x ${newItem.title} to your Order Bag`);
  };

  const handleJoinCraving = async (id: string) => {
    const res = await api.joinCrowdDrop(id);
    setCrowdDrops((prev) => prev.map((c) => (c.id === id ? res.item : c)));
    if (selectedDish?.id === id) {
      setSelectedDish(res.item);
    }
    showToast(`Craving joined for ${res.item.name}`);
  };

  const handleCreateCraving = async (payload: {
    name: string;
    restaurant: string;
    campusZone: string;
    category: DishCategory;
    regularPrice: number;
    dropPrice: number;
    targetCount: number;
    pickupWindow: string;
    description: string;
  }) => {
    const res = await api.createCrowdDrop(payload);
    setCrowdDrops((prev) => [res.item, ...prev]);
    showToast(`Published craving: ${res.item.name}`);
  };

  const handleAddCrowdDropToCart = (
    dish: CrowdDropItem,
    quantity = 1,
    selectedAlternatives: AllergenAlternative[] = []
  ) => {
    const extrasSum = selectedAlternatives.reduce((sum, alt) => sum + alt.extraPrice, 0);
    const altKey = selectedAlternatives
      .map((alt) => alt.id)
      .sort()
      .join(',');
    const altLabels = selectedAlternatives.map((alt) => alt.label).join(', ');

    addCartItem({
      id: altKey ? `${dish.id}::${altKey}` : dish.id,
      sourceType: 'crowddrop',
      title: altLabels ? `${dish.name} (${altLabels})` : dish.name,
      vendor: dish.restaurant,
      unitPrice: dish.dropPrice + extrasSum,
      regularUnitPrice: dish.regularPrice + extrasSum,
      quantity,
      fulfillment: 'App Delivery',
      pickupWindow: dish.pickupWindow,
      imageUrl: dish.imageUrl,
    });
  };

  const handleAddFestivalDish = (
    dish: FestivalDish,
    discountPct: number,
    festivalName: string,
    quantity: number
  ) => {
    const qualifiesForPackDiscount = quantity >= 3;
    if (qualifiesForPackDiscount && discountPct > 0) {
      setFestivalDiscountPct((prev) => Math.max(prev, discountPct));
    }
    const chargedPrice = qualifiesForPackDiscount ? dish.festivePrice : dish.regularPrice;
    addCartItem({
      id: dish.id,
      sourceType: 'festival',
      title: `${dish.name} (${festivalName})`,
      vendor: dish.vendor,
      unitPrice: chargedPrice,
      regularUnitPrice: dish.regularPrice,
      festiveUnitPrice: dish.festivePrice,
      quantity,
      fulfillment: 'App Delivery',
      pickupWindow: qualifiesForPackDiscount
        ? `${quantity}x Festive Pack Discount Applied`
        : 'Standard Single Pack (Order 3+ for Discount)',
      imageUrl: dish.imageUrl,
    });
  };

  const handleAddGymMeal = (meal: GymMealItem) => {
    addCartItem({
      id: meal.id,
      sourceType: 'gym',
      title: `${meal.name} (${meal.proteinGrams}g P)`,
      vendor: meal.cafe,
      unitPrice: meal.price,
      regularUnitPrice: meal.regularPrice,
      quantity: 1,
      fulfillment: 'App Delivery',
      pickupWindow: `Ready in ${meal.prepTime}`,
      imageUrl: meal.imageUrl,
    });
  };

  const handleApproveRecovery = (
    scenario: OrderRecoveryScenario,
    alternative: RecoveryAlternative
  ) => {
    addCartItem({
      id: `rec-${alternative.id}`,
      sourceType: 'recovery',
      title: `${alternative.dishName} (Recovered)`,
      vendor: alternative.restaurant,
      unitPrice: alternative.price,
      regularUnitPrice: scenario.originalAmountPaid,
      quantity: 1,
      fulfillment: 'App Delivery',
      pickupWindow: `Priority Recovery · ${alternative.etaMinutes} min ETA`,
      imageUrl: alternative.imageUrl,
    });
    showToast(
      `Switched to ${alternative.restaurant} & adjusted ${scenario.paymentMethodLabel}`
    );
  };

  const handleScheduleOrder = (item: CartItem, notifyReady: boolean) => {
    addCartItem(item);
    if (notifyReady) {
      showToast(`Scheduled for ${item.pickupWindow} · Ready notification active`);
    }
  };

  const handleReserveSurplus = async (
    item: SurplusItem,
    fulfillment: 'Shop Pickup' | 'App Delivery'
  ) => {
    const res = await api.reserveSurplus(item.id, 1);
    setSurplusItems((prev) => prev.map((s) => (s.id === item.id ? res.item : s)));
    addCartItem({
      id: item.id,
      sourceType: 'surplus',
      title: item.name,
      vendor: item.bakeryName,
      unitPrice: item.discountedPrice,
      regularUnitPrice: item.originalPrice,
      quantity: 1,
      fulfillment,
      pickupWindow: item.pickupWindow,
      consumeBy: item.consumeBy,
      imageUrl: item.imageUrl,
    });
  };

  const handleOrderSurpriseBag = async (
    bag: SurpriseBag,
    fulfillment: 'Shop Pickup' | 'App Delivery'
  ) => {
    const res = await api.orderSurpriseBag(bag.id);
    setSurpriseBags((prev) => prev.map((b) => (b.id === bag.id ? res.bag : b)));
    addCartItem({
      id: bag.id,
      sourceType: 'surprise',
      title: `${bag.title} (${bag.tierLabel})`,
      vendor: bag.partnerName,
      unitPrice: bag.price,
      regularUnitPrice: bag.estimatedValue,
      quantity: 1,
      fulfillment,
      pickupWindow: bag.pickupWindow,
      consumeBy: bag.consumeBy,
      imageUrl: bag.imageUrl,
    });
  };

  const handleCreateSurplus = async (payload: {
    name: string;
    bakeryName: string;
    area: string;
    originalPrice: number;
    discountedPrice: number;
    quantityLeft: number;
    pickupWindow: string;
    consumeBy: string;
    description: string;
  }) => {
    const res = await api.createSurplus(payload);
    setSurplusItems((prev) => [res.item, ...prev]);
    showToast(`Listed surplus batch from ${res.item.bakeryName}`);
  };

  const handleSponsorCharity = async (
    ngo: NgoPartner,
    kitchen: NgoKitchenOption,
    mealCount: number
  ) => {
    const res = await api.sponsorCharityBulk(ngo.id, kitchen.id, mealCount);
    setNgoPartners((prev) => prev.map((p) => (p.id === ngo.id ? res.partner : p)));
    setCharityDiscountPct((prev) => Math.max(prev, res.unlockedDiscountPct));
    showToast(
      `Funded ${mealCount} meals from ${kitchen.name} for ${ngo.name} · ${res.unlockedDiscountPct}% discount unlocked`
    );
  };

  const handleBookTiffinSubscription = (payload: {
    vendor: TiffinVendor;
    cadence: 'Weekly' | 'Monthly';
    mealSlot: 'Lunch Only' | 'Dinner Only' | 'Lunch + Dinner';
    price: number;
  }) => {
    const regularValue = Math.round(payload.price * 1.25);
    addCartItem({
      id: `${payload.vendor.id}-${payload.cadence}-${payload.mealSlot}`,
      sourceType: 'crowddrop',
      title: `${payload.cadence} Tiffin (${payload.mealSlot})`,
      vendor: payload.vendor.name,
      unitPrice: payload.price,
      regularUnitPrice: regularValue,
      quantity: 1,
      fulfillment: 'App Delivery',
      pickupWindow: 'Daily Lunch & Dinner Schedule',
      imageUrl: payload.vendor.imageUrl,
    });
  };

  const handleCreateSplit = async (payload: {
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
    const res = await api.createSplit(payload);
    setSplits((prev) => [res.split, ...prev]);
    showToast('In-app bill split requests dispatched to your group');
  };

  const handleConfirmSplitModalAndPay = async (payload: {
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
  }) => {
    const res = await api.createSplit({
      mode: payload.mode,
      totalAmount: payload.totalAmount,
      discountApplied: payload.discountApplied,
      participants: payload.participants,
    });
    setSplits((prev) => [res.split, ...prev]);
    setSplitModalOpen(false);
    setSplitShareForCheckout(payload.userShareAmount);
    setCheckoutPageOpen(true);
  };

  const handleMarkPaid = async (splitId: string, participantId: string) => {
    const res = await api.markSplitPaid(splitId, participantId);
    setSplits((prev) => prev.map((s) => (s.id === splitId ? res.split : s)));
    showToast('Friend share marked paid in-app');
  };

  const handleEarnToken = async (kind: TokenKind, sourceLabel: string) => {
    const res = await api.earnToken(kind, sourceLabel);
    setTokens(res.tokens);
    setTokenPoints(res.totalPoints);
    setTokenDiscountPct(res.unlockedDiscountPct);
    setFreeDessertUnlocked(res.freeDessertUnlocked);
    setFreeDessertName(res.freeDessertName);
    setLastTokenId(res.token.id);
    showToast(
      `Earned ${kind.toUpperCase()} token (+${res.token.points} pts)! (${res.tokens.length}/15)`
    );
  };

  const handleResetTokens = async () => {
    const res = await api.resetTokens();
    setTokens(res.tokens);
    setTokenPoints(res.totalPoints);
    setTokenDiscountPct(res.unlockedDiscountPct);
    setFreeDessertUnlocked(res.freeDessertUnlocked);
    setFreeDessertName(res.freeDessertName);
    setLastTokenId(null);
    showToast('Started a fresh 15-token sticker sheet');
  };

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#150F0C] text-[#FAF7F2] flex flex-col">
      <Navbar
        cartCount={totalBagCount}
        tokenCount={tokens.length}
        priceFilter={priceFilter}
        ratingSort={ratingSort}
        onChangePriceFilter={setPriceFilter}
        onChangeRatingSort={setRatingSort}
        onOpenCart={() => setBagOpen(true)}
        onOpenTokens={() => setTokenModalOpen(true)}
        onOpenArcade={() => setArcadeModalOpen(true)}
        chatbotSlot={
          <AnimeChefChatbot
            crowdDrops={crowdDrops}
            gymMeals={gymMeals}
            festivals={festivalCollections}
            surplusItems={surplusItems}
            onAddToCart={addCartItem}
          />
        }
      />

      {checkoutPageOpen ? (
        <main className="flex-1">
          <PaymentGatewayView
            items={cart}
            charityDiscountPct={charityDiscountPct}
            tokenDiscountPct={tokenDiscountPct}
            festivalDiscountPct={festivalDiscountPct}
            gameDiscountPct={arcadeDiscountPct}
            freeDessertName={freeDessertName}
            splitUserShare={splitShareForCheckout}
            onBack={() => {
              setCheckoutPageOpen(false);
              setSplitShareForCheckout(null);
            }}
            onCompletePayment={(receipt) => {
              setCheckoutPageOpen(false);
              setSplitShareForCheckout(null);
              setCart([]);
              setActiveReceipt(receipt);
            }}
          />
        </main>
      ) : (
        <main className="flex-1">
          {loading ? (
            <div className="max-w-[1240px] mx-auto px-6 py-28 text-center">
              <p className="font-display text-2xl text-[#FAF7F2]">Loading Savora kitchens...</p>
            </div>
          ) : (
            <>
              <HeroSemicircle
                dishes={crowdDrops}
                charityMealsFunded={ngoPartners.reduce((sum, p) => sum + p.mealsFundedToday, 0)}
                userProfile={userProfile}
                onSelectDish={(dish) => setSelectedDish(dish)}
                onExploreCrowdDrops={() => scrollToSection('crowddrops')}
                onExploreSurplus={() => scrollToSection('surplus')}
                onOpenSignUp={() => setSignUpOpen(true)}
              />

              {/* Quick Filtered View When Navbar Budget or Rating Sort Is Active */}
              {quickFilteredResults.length > 0 && (
                <section className="bg-[#1C1410] text-[#FAF7F2] py-10 border-y border-[#C86832]/30">
                  <div className="max-w-[1240px] mx-auto px-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-[#E89B6C] font-semibold">
                          Navbar Filter Match ({quickFilteredResults.length} Dishes)
                        </p>
                        <h2 className="font-display text-2xl font-semibold text-[#FAF7F2]">
                          {priceFilter === 'under100'
                            ? 'Meals Under ₹100'
                            : priceFilter === 'under250'
                              ? 'Meals Under ₹250'
                              : priceFilter === 'under500'
                                ? 'Meals Under ₹500'
                                : 'All Savora Meals'}{' '}
                          {ratingSort === 'highest'
                            ? '· Highest to Lowest Rating'
                            : ratingSort === 'lowest'
                              ? '· Lowest to Highest Rating'
                              : ''}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPriceFilter('all');
                          setRatingSort('featured');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-[#FAF7F2] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> Clear Filters
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {quickFilteredResults.map((entry) => (
                        <div
                          key={`flt-${entry.sectionLabel}-${entry.id}`}
                          className="bg-[#150F0C] border border-white/10 rounded-2xl p-3.5 flex flex-col justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                              <DishImage
                                src={entry.imageUrl}
                                alt={entry.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11px] text-[#D89B72] truncate">
                                {entry.sectionLabel} · {entry.vendor}
                              </p>
                              <p className="text-xs font-semibold text-[#FAF7F2] line-clamp-2">
                                {entry.name}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                            <div className="flex items-center gap-2 font-mono-tabular">
                              <span className="font-semibold text-[#FAF7F2]">₹{entry.price}</span>
                              <span className="inline-flex items-center gap-0.5 text-[#E89B6C]">
                                <Star className="w-3 h-3 fill-[#E89B6C]" />
                                {entry.rating.toFixed(1)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => addCartItem(entry.cartItem)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-[11px] font-medium cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> Add
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {(() => {
                const now = new Date();
                const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
                  now.getDate()
                ).padStart(2, '0')}`;
                const isFestivalDayToday = festivalCollections.some((col) =>
                  col.calendarDates.includes(todayIso)
                );

                return (
                  <>
                    {isFestivalDayToday && (
                      <FestivalSpecialsSection
                        collections={festivalCollections}
                        isFirstBelowHero={true}
                        onAddFestivalDish={handleAddFestivalDish}
                      />
                    )}

                    <CrowdDropSection
                      items={filteredCrowdDrops.length > 0 ? filteredCrowdDrops : crowdDrops}
                      isFirstBelowHero={!isFestivalDayToday}
                      onJoinCraving={handleJoinCraving}
                      onAddToCart={(dish) => handleAddCrowdDropToCart(dish, 1)}
                      onSelectDish={(dish) => setSelectedDish(dish)}
                      onCreateCraving={handleCreateCraving}
                    />

                    <TiffinDabbaSection
                      vendors={tiffinVendors}
                      onBookSubscription={handleBookTiffinSubscription}
                    />

                    <GymProteinSection
                      meals={filteredGymMeals.length > 0 ? filteredGymMeals : gymMeals}
                      onAddToCart={handleAddGymMeal}
                    />

                    <SurplusRescueSection
                      surplusItems={surplusItems}
                      surpriseBags={surpriseBags}
                      onReserveSurplus={handleReserveSurplus}
                      onOrderSurpriseBag={handleOrderSurpriseBag}
                      onCreateSurplus={handleCreateSurplus}
                    />

                    {!isFestivalDayToday && (
                      <FestivalSpecialsSection
                        collections={festivalCollections}
                        isFirstBelowHero={false}
                        onAddFestivalDish={handleAddFestivalDish}
                      />
                    )}

                    <CharityBulkSection
                      partners={ngoPartners}
                      unlockedDiscountPct={charityDiscountPct}
                      onSponsorBulk={handleSponsorCharity}
                    />

                    <OrderRecoverySection
                      scenarios={recoveryScenarios}
                      onApproveRecovery={handleApproveRecovery}
                    />

                    <ScheduledOrderSection
                      dishes={crowdDrops}
                      pickupLockers={pickupLockers}
                      onScheduleOrder={handleScheduleOrder}
                    />

                    <BillSplitSection
                      cartItems={cart}
                      discountPct={
                        charityDiscountPct +
                        tokenDiscountPct +
                        festivalDiscountPct +
                        arcadeDiscountPct
                      }
                      splits={splits}
                      onCreateSplit={handleCreateSplit}
                      onMarkPaid={handleMarkPaid}
                    />
                  </>
                );
              })()}
            </>
          )}
        </main>
      )}

      <Footer onOpenArcade={() => setArcadeModalOpen(true)} />

      <DishDetailModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
        onAddToOrder={handleAddCrowdDropToCart}
        onJoinCraving={handleJoinCraving}
      />

      <OrderBagDrawer
        isOpen={bagOpen}
        items={cart}
        charityDiscountPct={charityDiscountPct}
        tokenDiscountPct={tokenDiscountPct}
        festivalDiscountPct={festivalDiscountPct}
        gameDiscountPct={arcadeDiscountPct}
        freeDessertName={freeDessertName}
        onClose={() => setBagOpen(false)}
        onUpdateQty={(id, delta) =>
          setCart((prev) => {
            const next = prev
              .map((item) => {
                if (item.id !== id) return item;
                const nextQty = item.quantity + delta;
                const nextUnitPrice =
                  item.sourceType === 'festival' && item.festiveUnitPrice
                    ? nextQty >= 3
                      ? item.festiveUnitPrice
                      : item.regularUnitPrice
                    : item.unitPrice;
                return { ...item, quantity: nextQty, unitPrice: nextUnitPrice };
              })
              .filter((item) => item.quantity > 0);

            const hasBulkFestival = next.some(
              (item) => item.sourceType === 'festival' && item.quantity >= 3
            );
            if (!hasBulkFestival) {
              setFestivalDiscountPct(0);
            }
            return next;
          })
        }
        onRemoveItem={(id) =>
          setCart((prev) => {
            const next = prev.filter((item) => item.id !== id);
            if (!next.some((item) => item.sourceType === 'festival' && item.quantity >= 3)) {
              setFestivalDiscountPct(0);
            }
            return next;
          })
        }
        onProceedToPayment={() => {
          setSplitShareForCheckout(null);
          setCheckoutPageOpen(true);
        }}
        onOpenSplitModal={() => setSplitModalOpen(true)}
      />

      <SplitBillModal
        isOpen={splitModalOpen}
        items={cart}
        charityDiscountPct={charityDiscountPct}
        tokenDiscountPct={tokenDiscountPct + festivalDiscountPct + arcadeDiscountPct}
        onClose={() => setSplitModalOpen(false)}
        onConfirmSplitAndPay={handleConfirmSplitModalAndPay}
      />

      <ReceiptRollDown
        receipt={activeReceipt}
        onClose={() => setActiveReceipt(null)}
        onOpenTokens={() => setTokenModalOpen(true)}
      />

      <TokenStickerModal
        isOpen={tokenModalOpen}
        tokens={tokens}
        totalPoints={tokenPoints}
        unlockedDiscountPct={tokenDiscountPct}
        freeDessertUnlocked={freeDessertUnlocked}
        lastAddedId={lastTokenId}
        onClose={() => setTokenModalOpen(false)}
        onEarnToken={handleEarnToken}
        onResetSheet={handleResetTokens}
      />

      <SignUpLocationModal
        isOpen={signUpOpen}
        existingUser={userProfile}
        onClose={() => setSignUpOpen(false)}
        onComplete={(profile) => {
          setUserProfile(profile);
          showToast(`Welcome ${profile.name}! Location set to ${profile.location}`);
        }}
      />

      <FoodArcadeModal
        isOpen={arcadeModalOpen}
        winStreak={arcadeWinStreak}
        arcadeDiscountPct={arcadeDiscountPct}
        onClose={() => setArcadeModalOpen(false)}
        onRoundWin={(gameName) => {
          const next = arcadeWinStreak + 1;
          setArcadeWinStreak(next);
          const pct = next >= 3 ? 20 : next >= 2 ? 10 : 0;
          showToast(
            pct > 0
              ? `Won ${gameName}! ${next}-round streak unlocked ${pct}% off your Order Bag!`
              : `Won ${gameName}! Win 1 more consecutive round for 10% off!`
          );
        }}
        onRoundLoss={(gameName) => {
          if (arcadeWinStreak > 0) {
            setArcadeWinStreak(0);
            showToast(`${gameName} ended — streak reset. Try another round!`);
          }
        }}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#1C1410] text-[#FAF7F2] border border-[#C86832]/50 shadow-2xl text-sm font-medium whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
