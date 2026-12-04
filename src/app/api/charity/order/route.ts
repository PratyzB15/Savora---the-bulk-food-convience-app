import { NextResponse } from 'next/server';
import { ngoPartners } from '../../../../../server/store.ts';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { ngoId, kitchenId, mealCount } = body ?? {};
  const partner = ngoPartners.find((n) => n.id === ngoId);
  if (!partner) {
    return NextResponse.json({ error: 'NGO partner not found.' }, { status: 404 });
  }
  const chosenKitchen =
    partner.kitchens.find((k) => k.id === kitchenId) ?? partner.kitchens[0];
  const count = Math.max(1, Number(mealCount) || 25);
  partner.mealsFundedToday += count;
  const rate = chosenKitchen
    ? chosenKitchen.subsidizedRatePerMeal
    : partner.subsidizedRatePerMeal;
  const totalContribution = count * rate;

  return NextResponse.json({
    partner,
    kitchen: chosenKitchen,
    mealCount: count,
    totalContribution,
    unlockedDiscountPct: partner.consumerDiscountPct,
  });
}
