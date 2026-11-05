import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Mail, ArrowRight, RefreshCw, Sparkles, ShieldCheck, KeyRound, Clock, RotateCcw } from 'lucide-react';

export const VerifyEmailPage: React.FC<{ token?: string; onVerified?: () => void }> = ({ token: propToken, onVerified }) => {
  const { setActiveNavTab, verifyOtp, resendOtp, verifyEmail } = useApp();

  const [verificationMode, setVerificationMode] = useState<'otp' | 'token'>('otp');
  const [email, setEmail] = useState<string>('');
  const [token, setToken] = useState<string>(propToken || '');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string>('');

  // 60-second resend cooldown
  const [cooldown, setCooldown] = useState<number>(0);
  // 5-minute expiry countdown (300 seconds)
  const [expiryTime, setExpiryTime] = useState<number>(300);

  useEffect(() => {
    // Check URL search params for ?token= or ?email=
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    const urlEmail = params.get('email');
    if (urlEmail) {
      setEmail(urlEmail);
    }
    if (urlToken) {
      setToken(urlToken);
      setVerificationMode('token');
      handleVerifyToken(urlToken);
    }
  }, []);

  // Cooldown countdown effect
  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  // Expiry countdown effect
  useEffect(() => {
    if (expiryTime <= 0) return;
    const interval = setInterval(() => {
      setExpiryTime((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [expiryTime]);

  const handleOtpDigitChange = (index: number, val: string) => {
    // Handle paste of 6 digits
    if (val.length > 1) {
      const cleanDigits = val.replace(/\D/g, '').slice(0, 6).split('');
      if (cleanDigits.length > 0) {
        const next = [...otpDigits];
        cleanDigits.forEach((d, i) => {
          if (i < 6) next[i] = d;
        });
        setOtpDigits(next);
        const nextIndex = Math.min(cleanDigits.length, 5);
        inputRefs.current[nextIndex]?.focus();
      }
      return;
    }

    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);

    // Auto-advance to next input
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const fullOtp = otpDigits.join('');
    if (fullOtp.length !== 6) {
      setStatus('error');
      setMessage('Please enter all 6 digits of the verification code.');
      return;
    }
    if (!email.trim()) {
      setStatus('error');
      setMessage('Please provide your registered email address.');
      return;
    }

    setIsVerifying(true);
    setStatus('idle');
    setMessage('');

    try {
      const res = await verifyOtp(email.trim(), fullOtp);
      if (res.success) {
        setStatus('success');
        setMessage(res.message || 'Email successfully verified! Your account is now active.');
        if (onVerified) onVerified();
      } else {
        setStatus('error');
        setMessage(res.error?.message || 'Invalid or expired 6-digit OTP code.');
      }
    } catch {
      setStatus('error');
      setMessage('Network error connecting to verification service.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email.trim()) {
      setStatus('error');
      setMessage('Please enter your email to resend the code.');
      return;
    }
    if (cooldown > 0) return;

    setIsResending(true);
    setStatus('idle');
    setMessage('');

    try {
      const res = await resendOtp(email.trim());
      if (res.success) {
        setMessage('A fresh 6-digit verification code has been dispatched to your email.');
        setCooldown(60);
        setExpiryTime(300);
        setOtpDigits(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      } else {
        setStatus('error');
        setMessage(res.error?.message || 'Failed to resend verification code. Please wait.');
      }
    } catch {
      setStatus('error');
      setMessage('Failed to connect to verification server.');
    } finally {
      setIsResending(false);
    }
  };

  const handleVerifyToken = async (tokenToVerify: string) => {
    if (!tokenToVerify.trim()) return;
    setIsVerifying(true);
    setStatus('idle');
    setMessage('');

    try {
      const res = await verifyEmail(tokenToVerify.trim());
      if (res.success) {
        setStatus('success');
        setMessage(res.message || 'Email successfully verified! You may now sign in.');
        if (onVerified) onVerified();
      } else {
        setStatus('error');
        setMessage(res.error?.message || 'The verification link is invalid or has expired.');
      }
    } catch {
      setStatus('error');
      setMessage('Network error connecting to verification service.');
    } finally {
      setIsVerifying(false);
    }
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="max-w-xl mx-auto py-12 px-4 sm:px-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden p-8 sm:p-10 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 text-slate-950 mx-auto flex items-center justify-center shadow-md">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Verify Your Account</h1>
          <p className="text-xs text-slate-500">
            SHEK'sLMS 6-Digit Email OTP Verification & Secure Account Activation
          </p>
        </div>

        {/* Success State */}
        {status === 'success' && (
          <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4 animate-in fade-in">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-base font-bold text-emerald-900">Email Verified Successfully!</h2>
              <p className="text-xs text-emerald-700 mt-1">{message}</p>
            </div>
            <button
              onClick={() => setActiveNavTab('login')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <span>Proceed to Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Error Alert */}
        {status === 'error' && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-3 animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Verification Notice:</span>
              <p className="mt-0.5">{message}</p>
            </div>
          </div>
        )}

        {/* Form Body (When not yet successful) */}
        {status !== 'success' && (
          <div className="space-y-6 pt-1">
            {/* Mode Switcher */}
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setVerificationMode('otp')}
                className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  verificationMode === 'otp'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                <span>6-Digit Code (Email OTP)</span>
              </button>
              <button
                type="button"
                onClick={() => setVerificationMode('token')}
                className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  verificationMode === 'token'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span>Security Token</span>
              </button>
            </div>

            {/* Email Address Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Registered Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your-email@example.com"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {verificationMode === 'otp' ? (
              /* OTP 6-Digit Verification Flow */
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-700">
                      Enter 6-Digit OTP Code
                    </label>
                    <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-500" />
                      Expires in: <strong className="text-slate-700">{formatSeconds(expiryTime)}</strong>
                    </span>
                  </div>

                  {/* 6 Auto-advancing Inputs */}
                  <div className="flex justify-between gap-2 sm:gap-3">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => { inputRefs.current[idx] = el; }}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        value={digit}
                        onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        className="w-12 h-13 sm:w-14 sm:h-14 text-center text-xl font-bold font-mono rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 shadow-xs transition-all"
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2 text-center">
                    Check your spam/promotions folder if the code doesn't appear in your primary inbox.
                  </p>
                </div>

                {/* Submit Verification Button */}
                <button
                  type="submit"
                  disabled={isVerifying || otpDigits.join('').length !== 6 || !email.trim()}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Verifying Code...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verify & Activate Account</span>
                    </>
                  )}
                </button>

                {/* Resend Cooldown Section */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Didn't receive the OTP code?</span>
                  <button
                    type="button"
                    disabled={isResending || cooldown > 0 || !email.trim()}
                    onClick={handleResendOtp}
                    className="font-bold text-amber-600 hover:text-amber-700 disabled:text-slate-400 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                    <span>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}</span>
                  </button>
                </div>
              </form>
            ) : (
              /* Security Token Flow */
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Security Verification Token (64-character SHA-256)
                  </label>
                  <input
                    type="text"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste 64-character token here..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="button"
                  disabled={isVerifying || !token.trim()}
                  onClick={() => handleVerifyToken(token)}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Validating Token...</span>
                    </>
                  ) : (
                    <span>Validate Token</span>
                  )}
                </button>
              </div>
            )}

            {/* Back to Login Link */}
            <div className="pt-2 text-center border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveNavTab('login')}
                className="text-xs text-blue-600 hover:underline font-semibold cursor-pointer"
              >
                ← Back to Sign In
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
