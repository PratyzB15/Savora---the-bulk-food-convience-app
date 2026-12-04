import { NextResponse } from 'next/server';
import { groupSplits } from '../../../../../../server/store.ts';
import type { GroupSplitRecord } from '../../../../../../server/types.ts';

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));

  let split = groupSplits.find((s) => s.id === id);
  if (!split && body?.knownSplit && body.knownSplit.id === id) {
    split = body.knownSplit as GroupSplitRecord;
    groupSplits.unshift(split);
  }
  if (!split) {
    return NextResponse.json({ error: 'Split record not found.' }, { status: 404 });
  }

  const { participantId } = body ?? {};
  const person = split.participants.find((p) => p.id === participantId);
  if (!person) {
    return NextResponse.json({ error: 'Participant not found.' }, { status: 404 });
  }
  person.paid = true;
  return NextResponse.json({ split });
}
