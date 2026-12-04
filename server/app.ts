import crypto from 'crypto';
import express from 'express';
import {
  crowdDrops,
  surplusItems,
  surpriseBags,
  ngoPartners,
  groupSplits,
  tokenStickers,
  tiffinVendors,
} from './store.ts';
import type { GroupSplitRecord, TokenKind, TokenSticker } from './types.ts';

const OTP_SECRET = process.env.OTP_SIGNING_SECRET || 'savora-campus-otp-fallback-secret';
const OTP_COOKIE_NAME = 'savora_otp';

function signOtpPayload(phone: string, otp: string, expiresAt: number): string {
  const payload = Buffer.from(`${phone}|${otp}|${expiresAt}`).toString('base64url');
  const sig = crypto.createHmac('sha256', OTP_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySignedOtpCookie(cookieHeader: string | undefined, phone: string, otp: string): boolean {
  if (!cookieHeader) return false;
  const cookies = cookieHeader.split(';').map((c) => c.trim());
  const entry = cookies.find((c) => c.startsWith(`${OTP_COOKIE_NAME}=`));
  if (!entry) return false;
  const token = decodeURIComponent(entry.slice(OTP_COOKIE_NAME.length + 1));
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', OTP_SECRET).update(payload).digest('base64url');
  if (sig !== expectedSig) return false;
  try {
    const decoded = Buffer.from(payload, 'base64url').toString('utf8');
    const [cookiePhone, cookieOtp, expStr] = decoded.split('|');
    const expiresAt = Number(expStr);
    if (!cookiePhone || !cookieOtp || !Number.isFinite(expiresAt)) return false;
    if (Date.now() > expiresAt) return false;
    return cookiePhone === phone && cookieOtp === otp;
  } catch {
    return false;
  }
}

export function createApiApp() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/crowddrops', (_req, res) => {
    res.json({ items: crowdDrops });
  });

  app.post('/api/crowddrops', (req, res) => {
    const {
      name,
      restaurant,
      campusZone,
      category,
      regularPrice,
      dropPrice,
      targetCount,
      pickupWindow,
      description,
    } = req.body ?? {};

    if (!name || !restaurant || !regularPrice || !dropPrice) {
      res.status(400).json({ error: 'Name, restaurant, and prices are required.' });
      return;
    }

    const parsedRegular = Number(regularPrice);
    const parsedDrop = Number(dropPrice);
    const parsedTarget = Math.max(5, Number(targetCount) || 25);

    const newItem = {
      id: `cd-${Date.now()}`,
      name: String(name).trim(),
      restaurant: String(restaurant).trim(),
      campusZone: String(campusZone || 'Central Campus').trim(),
      category:
        category === 'Biryani & Bowls' || category === 'Bakery & Snacks'
          ? category
          : ('Mains' as const),
      description:
        String(description || '').trim() ||
        'Student-requested collective craving batch prepared fresh on campus unlock.',
      imageUrl: '/src/assets/images/dish_truffle_burger_1796335898170.jpg',
      regularPrice: parsedRegular,
      dropPrice: parsedDrop,
      targetCount: parsedTarget,
      currentCount: 1,
      pickupWindow: String(pickupWindow || '8:00 PM – 9:00 PM').trim(),
      rating: 4.8,
      prepTime: '20–25 min',
      calories: 580,
      ingredients: [
        { name: 'Fresh batch ingredients', origin: 'Local Partner' },
        { name: 'Made on unlock', origin: 'Zero waste prep' },
      ],
      allergens: ['Gluten (Wheat Bread/Base)', 'Dairy'],
      allergenAlternatives: [
        {
          id: 'alt-gf-default',
          label: 'Gluten-Free Bread / Base Swap',
          replaces: 'Gluten (Wheat Bread/Base)',
          extraPrice: 50,
        },
        {
          id: 'alt-soy-default',
          label: 'Soy Milk / Dairy-Free Prep',
          replaces: 'Dairy',
          extraPrice: 30,
        },
      ],
      joinedByUser: true,
    };

    crowdDrops.unshift(newItem);
    res.status(201).json({ item: newItem });
  });

  app.post('/api/crowddrops/:id/join', (req, res) => {
    const item = crowdDrops.find((c) => c.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'CrowdDrop not found.' });
      return;
    }
    if (!item.joinedByUser) {
      item.currentCount += 1;
      item.joinedByUser = true;
    }
    res.json({ item });
  });

  app.get('/api/surplus', (_req, res) => {
    res.json({ items: surplusItems, surpriseBags });
  });

  app.post('/api/surplus', (req, res) => {
    const {
      name,
      bakeryName,
      area,
      originalPrice,
      discountedPrice,
      quantityLeft,
      pickupWindow,
      consumeBy,
      description,
    } = req.body ?? {};

    if (!name || !bakeryName || !originalPrice || !discountedPrice || !pickupWindow || !consumeBy) {
      res.status(400).json({
        error: 'Item name, bakery, prices, pickup window, and consume-by time are required.',
      });
      return;
    }

    const newSurplus = {
      id: `sur-${Date.now()}`,
      name: String(name).trim(),
      bakeryName: String(bakeryName).trim(),
      area: String(area || '0.5 km · Campus Edge').trim(),
      description:
        String(description || '').trim() ||
        'Fresh end-of-day surplus batch sealed for immediate pickup or app delivery.',
      imageUrl: '/src/assets/images/dish_artisan_pastries_1796335898701.jpg',
      originalPrice: Number(originalPrice),
      discountedPrice: Number(discountedPrice),
      quantityLeft: Math.max(1, Number(quantityLeft) || 4),
      pickupWindow: String(pickupWindow).trim(),
      consumeBy: String(consumeBy).trim(),
      fulfillment: ['Shop Pickup', 'App Delivery'] as ('Shop Pickup' | 'App Delivery')[],
    };

    surplusItems.unshift(newSurplus);
    res.status(201).json({ item: newSurplus });
  });

  app.post('/api/surplus/:id/reserve', (req, res) => {
    const item = surplusItems.find((s) => s.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Surplus item not found.' });
      return;
    }
    const qty = Math.max(1, Number(req.body?.quantity) || 1);
    if (item.quantityLeft < qty) {
      res.status(400).json({ error: 'Not enough surplus quantity left.' });
      return;
    }
    item.quantityLeft -= qty;
    res.json({ item });
  });

  app.post('/api/surprise-bags/:id/order', (req, res) => {
    const bag = surpriseBags.find((b) => b.id === req.params.id);
    if (!bag) {
      res.status(404).json({ error: 'Surprise bag not found.' });
      return;
    }
    if (bag.remaining <= 0) {
      res.status(400).json({ error: 'This surprise bag tier is sold out for tonight.' });
      return;
    }
    bag.remaining -= 1;
    res.json({ bag });
  });

  app.get('/api/charity', (_req, res) => {
    res.json({ partners: ngoPartners });
  });

  app.post('/api/charity/order', (req, res) => {
    const { ngoId, kitchenId, mealCount } = req.body ?? {};
    const partner = ngoPartners.find((n) => n.id === ngoId);
    if (!partner) {
      res.status(404).json({ error: 'NGO partner not found.' });
      return;
    }
    const chosenKitchen =
      partner.kitchens.find((k) => k.id === kitchenId) ?? partner.kitchens[0];
    const count = Math.max(1, Number(mealCount) || 25);
    partner.mealsFundedToday += count;
    const rate = chosenKitchen
      ? chosenKitchen.subsidizedRatePerMeal
      : partner.subsidizedRatePerMeal;
    const totalContribution = count * rate;
    res.json({
      partner,
      kitchen: chosenKitchen,
      mealCount: count,
      totalContribution,
      unlockedDiscountPct: partner.consumerDiscountPct,
    });
  });

  app.get('/api/tokens', (_req, res) => {
    const totalPoints = tokenStickers.reduce((sum, t) => sum + t.points, 0);
    const unlockedDiscountPct =
      tokenStickers.length >= 15
        ? totalPoints >= 35
          ? 30
          : totalPoints >= 25
            ? 22
            : 15
        : 0;
    const freeDessertUnlocked = tokenStickers.length >= 15 && totalPoints >= 35;
    res.json({
      tokens: tokenStickers,
      totalPoints,
      unlockedDiscountPct,
      freeDessertUnlocked,
      freeDessertName: freeDessertUnlocked ? 'Molten Chocolate Lava Cake (Free)' : null,
    });
  });

  app.post('/api/tokens/earn', (req, res) => {
    const { kind, sourceLabel, knownTokens } = req.body ?? {};

    if (Array.isArray(knownTokens) && knownTokens.length > tokenStickers.length) {
      tokenStickers.splice(0, tokenStickers.length, ...knownTokens.slice(0, 15));
    }

    const validKind: TokenKind =
      kind === 'gold' || kind === 'silver' || kind === 'bronze' ? kind : 'silver';
    const points = validKind === 'gold' ? 3 : validKind === 'silver' ? 2 : 1;

    if (tokenStickers.length >= 15) {
      res.status(400).json({ error: 'Sticker sheet is full (15/15). Claim or reset your sheet first.' });
      return;
    }

    const newToken: TokenSticker = {
      id: `tok-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: validKind,
      points,
      sourceLabel: String(sourceLabel || 'Community rating reward').trim(),
      earnedAt: 'Just now',
    };

    tokenStickers.push(newToken);
    const totalPoints = tokenStickers.reduce((sum, t) => sum + t.points, 0);
    const unlockedDiscountPct =
      tokenStickers.length >= 15
        ? totalPoints >= 35
          ? 30
          : totalPoints >= 25
            ? 22
            : 15
        : 0;
    const freeDessertUnlocked = tokenStickers.length >= 15 && totalPoints >= 35;

    res.status(201).json({
      token: newToken,
      tokens: tokenStickers,
      totalPoints,
      unlockedDiscountPct,
      freeDessertUnlocked,
      freeDessertName: freeDessertUnlocked ? 'Molten Chocolate Lava Cake (Free)' : null,
    });
  });

  app.post('/api/tokens/reset', (_req, res) => {
    tokenStickers.splice(0, tokenStickers.length);
    res.json({
      tokens: tokenStickers,
      totalPoints: 0,
      unlockedDiscountPct: 0,
      freeDessertUnlocked: false,
      freeDessertName: null,
    });
  });

  app.get('/api/tiffin', (_req, res) => {
    res.json({ vendors: tiffinVendors });
  });

  const pendingOtps = new Map<string, string>();

  app.post('/api/auth/send-otp', (req, res) => {
    const { name, phone } = req.body ?? {};
    const cleanPhone = String(phone || '').trim();
    if (!name || cleanPhone.length < 7) {
      res.status(400).json({ error: 'Valid name and phone number are required.' });
      return;
    }
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    pendingOtps.set(cleanPhone, otp);

    const signed = signOtpPayload(cleanPhone, otp, Date.now() + 10 * 60 * 1000);
    res.setHeader(
      'Set-Cookie',
      `${OTP_COOKIE_NAME}=${encodeURIComponent(signed)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600`
    );
    res.json({ sent: true, demoOtp: otp });
  });

  app.post('/api/auth/verify-otp', (req, res) => {
    const { phone, otp } = req.body ?? {};
    const cleanPhone = String(phone || '').trim();
    const cleanOtp = String(otp || '').trim();
    const expected = pendingOtps.get(cleanPhone);
    const cookieMatched = verifySignedOtpCookie(req.headers.cookie, cleanPhone, cleanOtp);

    if ((!expected || expected !== cleanOtp) && !cookieMatched) {
      res.status(400).json({ error: 'Invalid OTP code. Please check the 4-digit code.' });
      return;
    }
    pendingOtps.delete(cleanPhone);
    res.setHeader(
      'Set-Cookie',
      `${OTP_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
    );
    res.json({ verified: true });
  });

  app.get('/api/splits', (_req, res) => {
    res.json({ splits: groupSplits });
  });

  app.post('/api/splits', (req, res) => {
    const { mode, totalAmount, discountApplied, participants } = req.body ?? {};
    if (!Array.isArray(participants) || participants.length === 0) {
      res.status(400).json({ error: 'At least one participant is required to split a bill.' });
      return;
    }
    const record: GroupSplitRecord = {
      id: `split-${Date.now()}`,
      mode: mode === 'by_item' ? 'by_item' : 'even',
      totalAmount: Number(totalAmount) || 0,
      discountApplied: Number(discountApplied) || 0,
      participants,
      createdAt: 'Just now',
    };
    groupSplits.unshift(record);
    res.status(201).json({ split: record });
  });

  app.post('/api/splits/:id/pay', (req, res) => {
    let split = groupSplits.find((s) => s.id === req.params.id);
    if (!split && req.body?.knownSplit && req.body.knownSplit.id === req.params.id) {
      split = req.body.knownSplit as GroupSplitRecord;
      groupSplits.unshift(split);
    }
    if (!split) {
      res.status(404).json({ error: 'Split record not found.' });
      return;
    }
    const { participantId } = req.body ?? {};
    const person = split.participants.find((p) => p.id === participantId);
    if (!person) {
      res.status(404).json({ error: 'Participant not found.' });
      return;
    }
    person.paid = true;
    res.json({ split });
  });

  return app;
}
