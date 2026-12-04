import { NextResponse } from 'next/server';
import { surplusItems } from '../../../../../../server/store.ts';

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const item = surplusItems.find((s) => s.id === id);
  if (!item) {
    return NextResponse.json({ error: 'Surplus item not found.' }, { status: 404 });
  }
  const body = await req.json().catch(() => ({}));
  const qty = Math.max(1, Number(body?.quantity) || 1);
  if (item.quantityLeft < qty) {
    return NextResponse.json({ error: 'Not enough surplus quantity left.' }, { status: 400 });
  }
  item.quantityLeft -= qty;
  return NextResponse.json({ item });
}
