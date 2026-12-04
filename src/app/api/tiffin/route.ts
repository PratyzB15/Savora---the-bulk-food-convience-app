import { NextResponse } from 'next/server';
import { tiffinVendors } from '../../../../server/store.ts';

export async function GET() {
  return NextResponse.json({ vendors: tiffinVendors });
}
