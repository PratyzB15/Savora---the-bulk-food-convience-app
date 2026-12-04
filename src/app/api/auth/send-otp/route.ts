import { NextResponse } from 'next/server';
import { OTP_COOKIE_NAME, pendingOtps, signOtpPayload } from '../../../../../server/otp.ts';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { name, phone } = body ?? {};
  const cleanPhone = String(phone || '').trim();
  if (!name || cleanPhone.length < 7) {
    return NextResponse.json(
      { error: 'Valid name and phone number are required.' },
      { status: 400 }
    );
  }

  const otp = String(Math.floor(1000 + Math.random() * 9000));
  pendingOtps.set(cleanPhone, otp);

  const signed = signOtpPayload(cleanPhone, otp, Date.now() + 10 * 60 * 1000);
  const res = NextResponse.json({ sent: true, demoOtp: otp });
  res.cookies.set(OTP_COOKIE_NAME, signed, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 600,
  });
  return res;
}
