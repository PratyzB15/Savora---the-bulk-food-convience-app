import { NextResponse } from 'next/server';
import { surpriseBags } from '../../../../../../server/store.ts';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const bag = surpriseBags.find((b) => b.id === id);
  if (!bag) {
    return NextResponse.json({ error: 'Surprise bag not found.' }, { status: 404 });
  }
  if (bag.remaining <= 0) {
    return NextResponse.json(
      { error: 'This surprise bag tier is sold out for tonight.' },
      { status: 400 }
    );
  }
  bag.remaining -= 1;
  return NextResponse.json({ bag });
}
