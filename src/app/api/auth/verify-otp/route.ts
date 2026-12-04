import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { OTP_COOKIE_NAME, pendingOtps, verifySignedOtpToken } from '../../../../../server/otp.ts';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { phone, otp } = body ?? {};
  const cleanPhone = String(phone || '').trim();
  const cleanOtp = String(otp || '').trim();

  const expected = pendingOtps.get(cleanPhone);
  const cookieStore = await cookies();
  const signedCookie = cookieStore.get(OTP_COOKIE_NAME)?.value;
  const cookieMatched = verifySignedOtpToken(signedCookie, cleanPhone, cleanOtp);

  if ((!expected || expected !== cleanOtp) && !cookieMatched) {
    return NextResponse.json(
      { error: 'Invalid OTP code. Please check the 4-digit code.' },
      { status: 400 }
    );
  }

  pendingOtps.delete(cleanPhone);
  const res = NextResponse.json({ verified: true });
  res.cookies.set(OTP_COOKIE_NAME, '', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 0,
  });
  return res;
}
