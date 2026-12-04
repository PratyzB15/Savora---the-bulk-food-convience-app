'use client';

import { useEffect, useState } from 'react';
import { api } from './services/api.ts';
import type {
  AllergenAlternative,
  CartItem,
  CrowdDropItem,
  DishCategory,
  GroupSplitRecord,
  NgoKitchenOption,
  NgoPartner,
  ReceiptData,
  SurplusItem,
  SurpriseBag,
  TiffinVendor,
  TokenKind,
  TokenSticker,
  UserProfile,
} from './types/index.ts';
import { Navbar } from './components/Navbar.tsx';
import { HeroSemicircle } from './components/HeroSemicircle.tsx';
import { CrowdDropSection } from './components/CrowdDropSection.tsx';
import { SurplusRescueSection } from './components/SurplusRescueSection.tsx';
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
import { Footer } from './components/Footer.tsx';

export default function App() {
  const [crowdDrops, setCrowdDrops] = useState<CrowdDropItem[]>([]);
  const [surplusItems, setSurplusItems] = useState<SurplusItem[]>([]);
  const [surpriseBags, setSurpriseBags] = useState<SurpriseBag[]>([]);
  const [ngoPartners, setNgoPartners] = useState<NgoPartner[]>([]);
  const [tiffinVendors, setTiffinVendors] = useState<TiffinVendor[]>([]);
  const [splits, setSplits] = useState<GroupSplitRecord[]>([]);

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
  const [selectedDish, setSelectedDish] = useState<CrowdDropItem | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [splitModalOpen, setSplitModalOpen] = useState(false);

  const [checkoutPageOpen, setCheckoutPageOpen] = useState(false);
  const [splitShareForCheckout, setSplitShareForCheckout] = useState<number | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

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
        const [cdRes, surRes, charRes, tifRes, splitRes, tokRes] = await Promise.all([
          api.getCrowdDrops(),
          api.getSurplus(),
          api.getCharityPartners(),
          api.getTiffins(),
          api.getSplits(),
          api.getTokens(),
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

  const addCartItem = (newItem: CartItem) => {
    setCart((prev) => {
      const existing = prev.find(
        (i) => i.id === newItem.id && i.fulfillment === newItem.fulfillment
      );
      if (existing) {
        return prev.map((i) =>
          i.id === newItem.id && i.fulfillment === newItem.fulfillment
            ? { ...i, quantity: i.quantity + newItem.quantity }
            : i
        );
      }
      return [...prev, newItem];
    });
    showToast(`Added ${newItem.title} to your Order Bag`);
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
        onOpenCart={() => setBagOpen(true)}
        onOpenTokens={() => setTokenModalOpen(true)}
      />

      {checkoutPageOpen ? (
        <main className="flex-1">
          <PaymentGatewayView
            items={cart}
            charityDiscountPct={charityDiscountPct}
            tokenDiscountPct={tokenDiscountPct}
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

              <CrowdDropSection
                items={crowdDrops}
                onJoinCraving={handleJoinCraving}
                onAddToCart={(dish) => handleAddCrowdDropToCart(dish, 1)}
                onSelectDish={(dish) => setSelectedDish(dish)}
                onCreateCraving={handleCreateCraving}
              />

              <SurplusRescueSection
                surplusItems={surplusItems}
                surpriseBags={surpriseBags}
                onReserveSurplus={handleReserveSurplus}
                onOrderSurpriseBag={handleOrderSurpriseBag}
                onCreateSurplus={handleCreateSurplus}
              />

              <CharityBulkSection
                partners={ngoPartners}
                unlockedDiscountPct={charityDiscountPct}
                onSponsorBulk={handleSponsorCharity}
              />

              <TiffinDabbaSection
                vendors={tiffinVendors}
                onBookSubscription={handleBookTiffinSubscription}
              />

              <BillSplitSection
                cartItems={cart}
                discountPct={charityDiscountPct + tokenDiscountPct}
                splits={splits}
                onCreateSplit={handleCreateSplit}
                onMarkPaid={handleMarkPaid}
              />
            </>
          )}
        </main>
      )}

      <Footer />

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
        freeDessertName={freeDessertName}
        onClose={() => setBagOpen(false)}
        onUpdateQty={(id, delta) =>
          setCart((prev) =>
            prev
              .map((item) =>
                item.id === id ? { ...item, quantity: item.quantity + delta } : item
              )
              .filter((item) => item.quantity > 0)
          )
        }
        onRemoveItem={(id) => setCart((prev) => prev.filter((item) => item.id !== id))}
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
        tokenDiscountPct={tokenDiscountPct}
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
