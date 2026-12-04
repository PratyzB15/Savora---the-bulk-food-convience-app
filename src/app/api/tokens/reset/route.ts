import { NextResponse } from 'next/server';
import { tokenStickers } from '../../../../../server/store.ts';

export async function POST() {
  tokenStickers.splice(0, tokenStickers.length);
  return NextResponse.json({
    tokens: tokenStickers,
    totalPoints: 0,
    unlockedDiscountPct: 0,
    freeDessertUnlocked: false,
    freeDessertName: null,
  });
}
