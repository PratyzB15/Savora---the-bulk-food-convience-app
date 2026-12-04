import { NextResponse } from 'next/server';
import { tokenStickers } from '../../../../server/store.ts';

export async function GET() {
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

  return NextResponse.json({
    tokens: tokenStickers,
    totalPoints,
    unlockedDiscountPct,
    freeDessertUnlocked,
    freeDessertName: freeDessertUnlocked ? 'Molten Chocolate Lava Cake (Free)' : null,
  });
}
