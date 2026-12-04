import { NextResponse } from 'next/server';
import { crowdDrops } from '../../../../server/store.ts';

export async function GET() {
  return NextResponse.json({ items: crowdDrops });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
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
  } = body ?? {};

  if (!name || !restaurant || !regularPrice || !dropPrice) {
    return NextResponse.json(
      { error: 'Name, restaurant, and prices are required.' },
      { status: 400 }
    );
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
        ? (category as 'Biryani & Bowls' | 'Bakery & Snacks')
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
  return NextResponse.json({ item: newItem }, { status: 201 });
}
