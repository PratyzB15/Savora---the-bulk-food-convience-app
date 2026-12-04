import { NextResponse } from 'next/server';
import { groupSplits } from '../../../../server/store.ts';
import type { GroupSplitRecord } from '../../../../server/types.ts';

export async function GET() {
  return NextResponse.json({ splits: groupSplits });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { mode, totalAmount, discountApplied, participants } = body ?? {};
  if (!Array.isArray(participants) || participants.length === 0) {
    return NextResponse.json(
      { error: 'At least one participant is required to split a bill.' },
      { status: 400 }
    );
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
  return NextResponse.json({ split: record }, { status: 201 });
}
