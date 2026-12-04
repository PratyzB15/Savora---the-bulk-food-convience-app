import { NextResponse } from 'next/server';
import { surplusItems, surpriseBags } from '../../../../server/store.ts';

export async function GET() {
  return NextResponse.json({ items: surplusItems, surpriseBags });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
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
  } = body ?? {};

  if (!name || !bakeryName || !originalPrice || !discountedPrice || !pickupWindow || !consumeBy) {
    return NextResponse.json(
      {
        error: 'Item name, bakery, prices, pickup window, and consume-by time are required.',
      },
      { status: 400 }
    );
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
  return NextResponse.json({ item: newSurplus }, { status: 201 });
}
