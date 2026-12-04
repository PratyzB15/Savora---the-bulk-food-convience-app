import { NextResponse } from 'next/server';
import { tokenStickers } from '../../../../../server/store.ts';
import type { TokenKind, TokenSticker } from '../../../../../server/types.ts';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { kind, sourceLabel, knownTokens } = body ?? {};

  if (Array.isArray(knownTokens) && knownTokens.length > tokenStickers.length) {
    tokenStickers.splice(0, tokenStickers.length, ...knownTokens.slice(0, 15));
  }

  const validKind: TokenKind =
    kind === 'gold' || kind === 'silver' || kind === 'bronze' ? kind : 'silver';
  const points = validKind === 'gold' ? 3 : validKind === 'silver' ? 2 : 1;

  if (tokenStickers.length >= 15) {
    return NextResponse.json(
      { error: 'Sticker sheet is full (15/15). Claim or reset your sheet first.' },
      { status: 400 }
    );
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

  return NextResponse.json(
    {
      token: newToken,
      tokens: tokenStickers,
      totalPoints,
      unlockedDiscountPct,
      freeDessertUnlocked,
      freeDessertName: freeDessertUnlocked ? 'Molten Chocolate Lava Cake (Free)' : null,
    },
    { status: 201 }
  );
}
