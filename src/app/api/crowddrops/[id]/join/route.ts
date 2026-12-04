import { NextResponse } from 'next/server';
import { crowdDrops } from '../../../../../../server/store.ts';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const item = crowdDrops.find((c) => c.id === id);
  if (!item) {
    return NextResponse.json({ error: 'CrowdDrop not found.' }, { status: 404 });
  }
  if (!item.joinedByUser) {
    item.currentCount += 1;
    item.joinedByUser = true;
  }
  return NextResponse.json({ item });
}
