import crypto from 'crypto';

const OTP_SECRET = process.env.OTP_SIGNING_SECRET || 'savora-campus-otp-fallback-secret';
export const OTP_COOKIE_NAME = 'savora_otp';
export const pendingOtps = new Map<string, string>();

export function signOtpPayload(phone: string, otp: string, expiresAt: number): string {
  const payload = Buffer.from(`${phone}|${otp}|${expiresAt}`).toString('base64url');
  const sig = crypto.createHmac('sha256', OTP_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySignedOtpToken(token: string | undefined, phone: string, otp: string): boolean {
  if (!token) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', OTP_SECRET).update(payload).digest('base64url');
  if (sig !== expectedSig) return false;
  try {
    const decoded = Buffer.from(payload, 'base64url').toString('utf8');
    const [cookiePhone, cookieOtp, expStr] = decoded.split('|');
    const expiresAt = Number(expStr);
    if (!cookiePhone || !cookieOtp || !Number.isFinite(expiresAt)) return false;
    if (Date.now() > expiresAt) return false;
    return cookiePhone === phone && cookieOtp === otp;
  } catch {
    return false;
  }
}
