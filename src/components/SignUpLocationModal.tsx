import { useState } from 'react';
import { CheckCircle2, LocateFixed, MapPin, Phone, ShieldCheck, User, X } from 'lucide-react';
import { api } from '../services/api.ts';
import type { UserProfile } from '../types/index.ts';

interface SignUpLocationModalProps {
  isOpen: boolean;
  existingUser: UserProfile | null;
  onClose: () => void;
  onComplete: (profile: UserProfile) => void;
}

export function SignUpLocationModal({
  isOpen,
  existingUser,
  onClose,
  onComplete,
}: SignUpLocationModalProps) {
  const [step, setStep] = useState<'details' | 'otp' | 'location'>(
    existingUser?.verified ? 'location' : 'details'
  );
  const [name, setName] = useState(existingUser?.name ?? '');
  const [phone, setPhone] = useState(existingUser?.phone ?? '');
  const [otpInput, setOtpInput] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState('');
  const [locationMode, setLocationMode] = useState<'gps' | 'manual'>('gps');
  const [manualLocation, setManualLocation] = useState(existingUser?.location ?? '');
  const [gpsStatus, setGpsStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.sendOtp(name, phone);
      setDemoOtpHint(res.demoOtp);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.verifyOtp(phone, otpInput);
      setStep('location');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP code.');
    } finally {
      setBusy(false);
    }
  };

  const handleEnableMobileLocation = () => {
    setError('');
    setLocationMode('gps');
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is unavailable in this browser. Please enter location manually.');
      setLocationMode('manual');
      return;
    }
    setGpsStatus('Detecting your mobile location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        const detected = `Live GPS (${lat}, ${lng}) · Campus Zone`;
        setManualLocation(detected);
        setGpsStatus(`Location locked: ${detected}`);
      },
      () => {
        setGpsStatus('Location permission declined. Enter your address or hostel manually below.');
        setLocationMode('manual');
      },
      { timeout: 6000 }
    );
  };

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualLocation.trim();
    if (!trimmed) {
      setError('Please turn on mobile location or enter your delivery location.');
      return;
    }
    onComplete({
      name: name.trim() || existingUser?.name || 'Guest',
      phone: phone.trim() || existingUser?.phone || '',
      verified: true,
      location: trimmed,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="signup-modal-title"
    >
      <div
        className="w-full max-w-md bg-[#FAF7F2] text-[#1A1310] rounded-[2rem] p-6 sm:p-7 shadow-2xl border border-black/10 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#8E532E] font-semibold">
              Savora Account
            </p>
            <h2 id="signup-modal-title" className="font-display text-2xl font-semibold mt-0.5">
              {step === 'details'
                ? 'Sign Up with Phone'
                : step === 'otp'
                  ? 'Verify OTP'
                  : 'Set Delivery Location'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign up modal"
            className="w-9 h-9 rounded-full bg-[#EFE8DD] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Progress Strip */}
        <div className="grid grid-cols-3 gap-2 text-[11px] font-medium">
          <div
            className={`py-1.5 text-center rounded-lg ${
              step === 'details' ? 'bg-[#1C1410] text-white' : 'bg-[#EFE8DD] text-[#594E45]'
            }`}
          >
            1. Details
          </div>
          <div
            className={`py-1.5 text-center rounded-lg ${
              step === 'otp' ? 'bg-[#1C1410] text-white' : 'bg-[#EFE8DD] text-[#594E45]'
            }`}
          >
            2. OTP Verify
          </div>
          <div
            className={`py-1.5 text-center rounded-lg ${
              step === 'location' ? 'bg-[#1C1410] text-white' : 'bg-[#EFE8DD] text-[#594E45]'
            }`}
          >
            3. Location
          </div>
        </div>

        {step === 'details' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#594E45] mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8E532E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#594E45] mb-1">
                Mobile Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#8E532E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-black/15 text-sm font-mono-tabular focus:outline-none focus:border-[#C86832]"
                />
              </div>
            </div>

            {error && <p className="text-xs text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Sending OTP...' : 'Send 4-Digit OTP'}
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="bg-[#EFE8DD] rounded-xl p-3.5 text-xs text-[#4D433B] space-y-1">
              <p className="inline-flex items-center gap-1.5 font-semibold text-[#1A1310]">
                <ShieldCheck className="w-4 h-4 text-[#C86832]" />
                <span>OTP Sent to {phone}</span>
              </p>
              {demoOtpHint && (
                <p className="font-mono-tabular text-[#8E532E]">
                  Verification code: <strong>{demoOtpHint}</strong>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#594E45] mb-1">
                Enter 4-Digit OTP
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                required
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="••••"
                className="w-full text-center tracking-[0.6em] py-3 rounded-xl bg-white border border-black/15 text-lg font-mono-tabular font-semibold focus:outline-none focus:border-[#C86832]"
              />
            </div>

            {error && <p className="text-xs text-red-700">{error}</p>}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setStep('details')}
                className="px-4 py-3 rounded-full border border-black/15 text-xs font-medium text-[#594E45] cursor-pointer"
              >
                Edit Phone
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex-1 py-3 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Verifying...' : 'Verify OTP'}
              </button>
            </div>
          </form>
        )}

        {step === 'location' && (
          <form onSubmit={handleSaveLocation} className="space-y-4">
            <div className="bg-[#EFE8DD] rounded-xl p-3 text-xs text-[#1A1310] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#C86832] shrink-0" />
              <span>Phone verified for {name || existingUser?.name}. Choose your delivery area:</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleEnableMobileLocation}
                className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer space-y-1 ${
                  locationMode === 'gps'
                    ? 'bg-[#1C1410] text-white border-[#1C1410]'
                    : 'bg-white text-[#1A1310] border-black/15 hover:border-[#C86832]'
                }`}
              >
                <LocateFixed className="w-4 h-4 text-[#C86832]" />
                <p className="text-xs font-semibold">Turn On Mobile Location</p>
              </button>

              <button
                type="button"
                onClick={() => setLocationMode('manual')}
                className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer space-y-1 ${
                  locationMode === 'manual'
                    ? 'bg-[#1C1410] text-white border-[#1C1410]'
                    : 'bg-white text-[#1A1310] border-black/15 hover:border-[#C86832]'
                }`}
              >
                <MapPin className="w-4 h-4 text-[#C86832]" />
                <p className="text-xs font-semibold">Enter Location Manually</p>
              </button>
            </div>

            {gpsStatus && <p className="text-xs text-[#8E532E]">{gpsStatus}</p>}

            <div>
              <label className="block text-xs font-medium text-[#594E45] mb-1">
                Delivery Address / Hostel / Neighborhood
              </label>
              <input
                type="text"
                required
                value={manualLocation}
                onChange={(e) => setManualLocation(e.target.value)}
                placeholder="e.g., Hostel Block B, North Campus Gate"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/15 text-sm focus:outline-none focus:border-[#C86832]"
              />
            </div>

            {error && <p className="text-xs text-red-700">{error}</p>}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Confirm Location &amp; Continue
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
