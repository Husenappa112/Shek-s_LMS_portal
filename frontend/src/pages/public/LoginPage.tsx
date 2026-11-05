import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DEVELOPER_INFO } from '../../data/mockData';
import {
  Lock,
  Mail,
  GraduationCap,
  Shield,
  Briefcase,
  Building,
  ArrowRight,
  Phone,
  Sparkles,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { loginWithEmail, resendVerification, verifyOtp, resendOtp, sendLoginOtp, requestPasswordReset, setActiveNavTab } = useApp();

  const [loginMode, setLoginMode] = useState<'password' | 'otp'>(() => {
    if (typeof window !== 'undefined') {
      const prefill = localStorage.getItem('sheks_lms_login_prefill_email');
      if (prefill) return 'otp';
    }
    return 'password';
  });

  const [email, setEmail] = useState(() => {
    if (typeof window !== 'undefined') {
      const prefill = localStorage.getItem('sheks_lms_login_prefill_email');
      if (prefill) {
        localStorage.removeItem('sheks_lms_login_prefill_email');
        return prefill;
      }
    }
    return '';
  });
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState('');
  const [inlineOtp, setInlineOtp] = useState('');
  const [isVerifyingInlineOtp, setIsVerifyingInlineOtp] = useState(false);
  const [otpInlineError, setOtpInlineError] = useState('');
  const [otpInlineSuccess, setOtpInlineSuccess] = useState('');
  const [otpSentNotice, setOtpSentNotice] = useState(false);

  // Forgot password modal state
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [isUserNotFound, setIsUserNotFound] = useState(false);

  const handleGoToRegister = () => {
    if (typeof window !== 'undefined' && email.trim()) {
      localStorage.setItem('sheks_lms_register_email', email.trim().toLowerCase());
    }
    setActiveNavTab('register');
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;

    setIsSendingReset(true);
    setForgotError('');
    setForgotSuccess('');

    try {
      const res = await requestPasswordReset(forgotEmail.trim());
      if (res.success) {
        setForgotSuccess(
          res.delivered
            ? `A secure password reset link has been dispatched to ${forgotEmail}. Please check your inbox and spam folder.`
            : `If an account exists for ${forgotEmail}, a password reset link has been dispatched.`
        );
      } else {
        setForgotError(res.error?.message || 'Failed to dispatch reset email.');
      }
    } catch {
      setForgotError('Network error while requesting password reset.');
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setIsSubmitting(true);
    setErrorMessage('');
    setErrorCode('');
    setResendSuccess('');

    try {
      const result = await loginWithEmail(email.trim(), password);
      if (result && !result.success) {
        const code = result.error?.code || '';
        const msg = result.error?.message || 'Invalid credentials or login rejected.';
        setErrorCode(code);
        setErrorMessage(msg);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to authenticate. Please check server connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillCredentials = (demoEmail: string, demoPass: string = 'password123') => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage('');
    setErrorCode('');
    setResendSuccess('');
  };

  const quickDemoLogin = async (demoEmail: string, demoPass: string = 'password123') => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setIsSubmitting(true);
    setErrorMessage('');
    setErrorCode('');
    setResendSuccess('');
    try {
      const result = await loginWithEmail(demoEmail, demoPass);
      if (result && !result.success) {
        setErrorMessage(result.error?.message || 'Login failed.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to authenticate.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email.trim()) return;
    setResending(true);
    setResendSuccess('');
    try {
      const res = await resendVerification(email.trim());
      if (res && res.success) {
        setResendSuccess('A new verification email token has been generated. Click below to verify.');
      } else {
        setErrorMessage(res?.error?.message || 'Failed to resend verification.');
      }
    } catch {
      setErrorMessage('Error requesting verification email resend.');
    } finally {
      setResending(false);
    }
  };

  const handleInlineOtpVerify = async () => {
    const code = inlineOtp.trim();
    if (!email.trim() || code.length !== 6) {
      setOtpInlineError('Please enter all 6 digits of the OTP.');
      return;
    }
    setIsVerifyingInlineOtp(true);
    setOtpInlineError('');
    setOtpInlineSuccess('');
    try {
      const res = await verifyOtp(email.trim(), code);
      if (res.success) {
        setOtpInlineSuccess('OTP verified successfully! Signing you in...');
        setActiveNavTab('portal');
        return;
      } else {
        setOtpInlineError(res.error?.message || 'Invalid or expired OTP code.');
      }
    } catch {
      setOtpInlineError('Connection failed while verifying OTP.');
    } finally {
      setIsVerifyingInlineOtp(false);
    }
  };

  const handleInlineResendOtp = async () => {
    if (!email.trim()) return;
    setResending(true);
    setOtpInlineError('');
    setOtpInlineSuccess('');
    try {
      const res = await sendLoginOtp(email.trim());
      if (res.success) {
        setOtpSentNotice(true);
        if (res.data?.delivered === false) {
          setOtpInlineError(`Account found, but email delivery notice: ${res.data?.deliveryError || 'SMTP connection issue'}. Please check server logs or click Resend.`);
        } else {
          setOtpInlineSuccess('A fresh 6-digit OTP has been sent to your email. Check your inbox and spam folder.');
        }
      } else {
        setOtpInlineError(res.error?.message || 'Failed to resend code.');
      }
    } catch {
      setOtpInlineError('Connection error requesting OTP resend.');
    } finally {
      setResending(false);
    }
  };

  const handleSendOtpForLogin = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setOtpInlineError('Please enter your email address to receive an OTP.');
      setIsUserNotFound(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setOtpInlineError('Please enter a valid email address with a domain (e.g. name@example.com).');
      setIsUserNotFound(false);
      return;
    }

    setResending(true);
    setOtpInlineError('');
    setOtpInlineSuccess('');
    setIsUserNotFound(false);
    try {
      const res = await sendLoginOtp(trimmed);
      if (res.success) {
        setOtpSentNotice(true);
        if (res.data?.delivered === false) {
          setOtpInlineError(`Account verified in database, but email delivery notice: ${res.data?.deliveryError || 'SMTP connection issue'}. Check spam or click Resend.`);
        } else {
          setOtpInlineSuccess(`A 6-digit verification OTP has been dispatched to ${trimmed}. Check your inbox and spam folder.`);
        }
      } else {
        const errorMsg = res.error?.message || 'Failed to send OTP code.';
        setOtpInlineError(errorMsg);
        if (
          res.error?.code === 'USER_NOT_FOUND' ||
          errorMsg.toLowerCase().includes('not found') ||
          errorMsg.toLowerCase().includes('register first')
        ) {
          setIsUserNotFound(true);
        }
      }
    } catch {
      setOtpInlineError('Error requesting OTP from server.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Side: Brand & Feature Highlights */}
        <div className="md:col-span-5 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden border border-amber-400/50 shadow-md bg-black shrink-0">
                <img
                  src={DEVELOPER_INFO.logoUrl}
                  alt="SHEK's LMS Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight text-white">
                  SHEK's<span className="text-amber-400">LMS</span>
                </span>
                <p className="text-[10px] text-amber-300 font-medium">{DEVELOPER_INFO.website}</p>
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Multi-Role LMS Authentication
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                Secure Enterprise Portal Gateway
              </h2>
              <p className="text-xs text-amber-200/80 font-serif italic mt-1">
                "{DEVELOPER_INFO.motto}"
              </p>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Database-driven authentication with bcrypt cryptographic password validation, token email verification, and multi-tenant dataset isolation.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-800 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" />
                <span><strong>Student Portal:</strong> Personalized learning paths &amp; verified quiz metrics</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-4 h-4 text-emerald-400 shrink-0" />
                <span><strong>Trainer Studio:</strong> Assigned course curricula &amp; student evaluation</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Building className="w-4 h-4 text-blue-400 shrink-0" />
                <span><strong>Org Owner Console:</strong> Tenant-isolated staff analytics &amp; license allocation</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-purple-400 shrink-0" />
                <span><strong>Super Admin:</strong> Global platform governance &amp; MongoDB storage</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-6 mt-6 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-3">
            <div className="w-10 h-12 rounded-xl overflow-hidden border border-amber-400/40 shrink-0 bg-black">
              <img
                src={DEVELOPER_INFO.avatarUrl}
                alt={DEVELOPER_INFO.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div>
              <p className="font-bold text-white text-xs">
                {DEVELOPER_INFO.name}
              </p>
              <p className="text-[10px] text-amber-400 font-medium">Founder &amp; Chief Architect</p>
              <p className="flex items-center gap-1.5 mt-0.5 text-slate-300">
                <Phone className="w-3 h-3 text-amber-400" />
                <span>{DEVELOPER_INFO.phone}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Authentication Form */}
        <div className="md:col-span-7 p-6 sm:p-10 space-y-6">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Sign In to Your Account</h3>
            <p className="text-xs text-slate-500 mt-1">
              Enter your registered credentials. Authenticated against MongoDB database.
            </p>
          </div>

          {/* Explicit Demo Login Box with 1-Click Sign In */}
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>✨ DEMO LOGIN MODE (1-Click Fill &amp; Instant Sign In)</span>
              </span>
              <span className="text-[9px] font-bold bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-full">
                Quick Access
              </span>
            </div>
            <p className="text-[10px] text-slate-600">
              Select any role persona to fill credentials, or click <strong>1-Click Sign In</strong> to log in immediately:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {/* Learner */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-amber-400 transition-all shadow-2xs space-y-2">
                <div
                  onClick={() => fillCredentials('shekannah2003@gmail.com', 'password123')}
                  className="cursor-pointer"
                  title="Click to fill credentials"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>Shekanna H</span>
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">Learner</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono truncate mt-0.5">shekannah2003@gmail.com</p>
                </div>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => quickDemoLogin('shekannah2003@gmail.com', 'password123')}
                  className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                >
                  <span>1-Click Learner Login</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* Super Admin */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-purple-400 transition-all shadow-2xs space-y-2">
                <div
                  onClick={() => fillCredentials('shekannah2003@gmail.com', 'password123')}
                  className="cursor-pointer"
                  title="Click to fill credentials"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-800 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5" />
                      <span>Shekanna H</span>
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">Super Admin</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono truncate mt-0.5">shekannah2003@gmail.com</p>
                </div>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => quickDemoLogin('shekannah2003@gmail.com', 'password123')}
                  className="w-full py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                >
                  <span>1-Click Admin Login</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* Trainer */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 transition-all shadow-2xs space-y-2">
                <div
                  onClick={() => fillCredentials('trainer@cloudscale.com', 'password123')}
                  className="cursor-pointer"
                  title="Click to fill credentials"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Ananya Iyer</span>
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Trainer</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono truncate mt-0.5">trainer@cloudscale.com</p>
                </div>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => quickDemoLogin('trainer@cloudscale.com', 'password123')}
                  className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                >
                  <span>1-Click Trainer Login</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* Org Admin */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-all shadow-2xs space-y-2">
                <div
                  onClick={() => fillCredentials('admin@cloudscale.com', 'password123')}
                  className="cursor-pointer"
                  title="Click to fill credentials"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-800 flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5" />
                      <span>Vikram Rao</span>
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">Org Owner</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono truncate mt-0.5">admin@cloudscale.com</p>
                </div>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => quickDemoLogin('admin@cloudscale.com', 'password123')}
                  className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                >
                  <span>1-Click Org Owner Login</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Error Message Display */}
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs space-y-2 animate-in fade-in">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-rose-900">
                    {errorCode === 'EMAIL_NOT_VERIFIED' ? 'Email Verification Required' : 'Authentication Failed'}
                  </p>
                  <p className="text-rose-700 mt-0.5">{errorMessage}</p>
                </div>
              </div>

              {errorCode === 'EMAIL_NOT_VERIFIED' && (
                <div className="pt-2 space-y-3 border-t border-rose-200">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-rose-900 block">
                      Enter 6-Digit OTP sent to {email}:
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="123456"
                        value={inlineOtp}
                        onChange={(e) => setInlineOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="w-36 px-3 py-1.5 rounded-lg border border-rose-300 text-center font-mono font-bold text-sm tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                      />
                      <button
                        type="button"
                        disabled={isVerifyingInlineOtp || inlineOtp.trim().length !== 6}
                        onClick={handleInlineOtpVerify}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1 shadow-xs"
                      >
                        {isVerifyingInlineOtp ? 'Verifying...' : 'Verify & Sign In'}
                      </button>
                    </div>
                  </div>

                  {otpInlineError && (
                    <p className="text-[11px] font-medium text-rose-700 animate-in fade-in">
                      ⚠️ {otpInlineError}
                    </p>
                  )}

                  {otpInlineSuccess && (
                    <p className="text-[11px] font-medium text-emerald-700 animate-in fade-in">
                      ✅ {otpInlineSuccess}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={resending}
                      onClick={handleInlineResendOtp}
                      className="text-[11px] text-rose-700 font-bold hover:underline cursor-pointer disabled:opacity-50"
                    >
                      {resending ? 'Resending Code...' : 'Resend 6-Digit OTP'}
                    </button>
                    <span className="text-slate-300">&middot;</span>
                    <button
                      type="button"
                      onClick={() => setActiveNavTab('verify-email')}
                      className="text-[11px] text-slate-600 hover:underline cursor-pointer"
                    >
                      Use Email Token Link Instead
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Resend Success Message */}
          {resendSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-2 animate-in fade-in">
              <div className="flex items-center gap-2 font-bold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{resendSuccess}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveNavTab('verify-email')}
                className="w-full py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 transition-all cursor-pointer"
              >
                Go to Verification Page
              </button>
            </div>
          )}

          {/* Mode Switcher: Password vs 1-Click OTP Sign In */}
          <div className="flex items-center p-1 bg-slate-100 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setLoginMode('password');
                setErrorMessage('');
                setOtpInlineError('');
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                loginMode === 'password'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Password Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('otp');
                setErrorMessage('');
                setOtpInlineError('');
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                loginMode === 'otp'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5 text-blue-600" />
              <span>1-Click OTP Sign In</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] bg-blue-100 text-blue-700 font-extrabold uppercase">
                Instant
              </span>
            </button>
          </div>

          {/* Mode 1: Password Login Form */}
          {loginMode === 'password' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. yourname@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Password</label>
                  <span className="text-[11px] text-slate-400">Encrypted via bcrypt</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Keep me signed in</span>
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setForgotPasswordOpen(true);
                      setForgotSuccess('');
                      setForgotError('');
                    }}
                    className="text-xs text-blue-600 hover:underline font-semibold cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                  <span className="text-slate-300">&middot;</span>
                  <button
                    type="button"
                    onClick={() => setActiveNavTab('verify-email')}
                    className="text-xs text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
                  >
                    Verify Token
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !email.trim() || !password}
                className="w-full py-3 rounded-2xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Validating Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to LMS</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Mode 2: 1-Click OTP Login Form */}
          {loginMode === 'otp' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>Passwordless One-Time Password (OTP) Sign In</span>
                </p>
                <p className="text-[11px] text-blue-700">
                  No password needed. Receive a secure 6-digit OTP code directly to your registered email inbox to sign in instantly.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setOtpSentNotice(false);
                      setOtpInlineError('');
                    }}
                    placeholder="e.g. yourname@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
                  />
                </div>
              </div>

              {otpInlineError && !otpSentNotice && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Notice:</span>
                    <p className="mt-0.5">{otpInlineError}</p>
                  </div>
                </div>
              )}

              {isUserNotFound && !otpSentNotice && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 space-y-2 animate-in fade-in">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-xs">New to SHEK'sLMS? Create Your Account</p>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        No active account was found for <strong>{email}</strong>. Register as a Student, Trainer, or Org Owner in under 10 seconds.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleGoToRegister}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <span>Register with this Email ({email || 'New User'}) →</span>
                  </button>
                </div>
              )}

              {/* Step 1: Send OTP Button */}
              {!otpSentNotice ? (
                <button
                  type="button"
                  disabled={resending || !email.trim()}
                  onClick={handleSendOtpForLogin}
                  className="w-full py-3 rounded-2xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {resending ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Sending 6-Digit OTP via SMTP...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      <span>Send 6-Digit OTP to Email</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              ) : (
                /* Step 2: Enter OTP & Sign In */
                <div className="space-y-4 pt-2 border-t border-slate-200 animate-in fade-in">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-800">Enter 6-Digit OTP Code</label>
                      <button
                        type="button"
                        onClick={() => setOtpSentNotice(false)}
                        className="text-[11px] text-blue-600 hover:underline"
                      >
                        Change Email
                      </button>
                    </div>
                    <input
                      type="text"
                      maxLength={6}
                      autoFocus
                      placeholder="• • • • • •"
                      value={inlineOtp}
                      onChange={(e) => setInlineOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full py-3 rounded-2xl border-2 border-blue-400 text-center font-mono font-black text-2xl tracking-[0.5em] text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-100 bg-white shadow-xs"
                    />
                  </div>

                  {otpInlineError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{otpInlineError}</span>
                    </div>
                  )}

                  {otpInlineSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{otpInlineSuccess}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isVerifyingInlineOtp || inlineOtp.trim().length !== 6}
                    onClick={handleInlineOtpVerify}
                    className="w-full py-3 rounded-2xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isVerifyingInlineOtp ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Verifying &amp; Signing In...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Verify &amp; Sign In Immediately</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <span>Didn't receive the OTP?</span>
                    <button
                      type="button"
                      disabled={resending}
                      onClick={handleInlineResendOtp}
                      className="font-bold text-blue-600 hover:underline cursor-pointer disabled:opacity-50"
                    >
                      {resending ? 'Resending Code...' : 'Resend 6-Digit OTP'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Registration Navigation Footer */}
          <div className="pt-4 border-t border-slate-200 text-center text-xs text-slate-500">
            <span>Don't have an account yet? </span>
            <button
              type="button"
              onClick={() => setActiveNavTab('register')}
              className="text-blue-600 font-bold hover:underline cursor-pointer"
            >
              Register as Student, Trainer or Org Admin →
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotPasswordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95">
            <div className="bg-gradient-to-r from-slate-900 to-blue-950 p-6 text-white text-center relative">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 text-blue-400 flex items-center justify-center mx-auto mb-2">
                <KeyRound className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold">Reset Your Password</h3>
              <p className="text-xs text-slate-300 mt-1">
                Enter your registered email and we'll dispatch a secure recovery link via Gmail SMTP.
              </p>
            </div>

            <div className="p-6 space-y-4">
              {forgotSuccess ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Recovery Link Dispatched</p>
                        <p className="text-emerald-800 mt-0.5">{forgotSuccess}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotPasswordOpen(false);
                      setForgotSuccess('');
                    }}
                    className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
                  >
                    Close &amp; Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                  {forgotError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{forgotError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Your Registered Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="e.g. learner@example.com"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setForgotPasswordOpen(false)}
                      className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSendingReset || !forgotEmail.trim()}
                      className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isSendingReset ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Dispatching...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Reset Link</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
