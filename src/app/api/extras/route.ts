import { NextResponse } from 'next/server';
import {
  gymMeals,
  festivalCollections,
  recoveryScenarios,
  pickupLockers,
} from '../../../../server/store.ts';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    gymMeals,
    festivalCollections,
    recoveryScenarios,
    pickupLockers,
  });
}
