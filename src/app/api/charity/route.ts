import { NextResponse } from 'next/server';
import { ngoPartners } from '../../../../server/store.ts';

export async function GET() {
  return NextResponse.json({ partners: ngoPartners });
}
