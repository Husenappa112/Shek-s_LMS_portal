import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { DEVELOPER_INFO } from '../../data/mockData';
import {
  Sparkles,
  CheckCircle2,
  Building,
  User,
  Mail,
  Phone,
  ArrowRight,
  ShieldCheck,
  Lock,
  Briefcase,
  AlertCircle,
  GraduationCap,
  Check,
  RefreshCw,
  KeyRound,
  Clock,
  RotateCcw,
} from 'lucide-react';

export const RegistrationPage: React.FC = () => {
  const { courses, addRegistration, registerUser, verifyOtp, resendOtp, verifyEmail, loginWithEmail, setActiveNavTab } = useApp();

  const [role, setRole] = useState<'LEARNER' | 'TRAINER' | 'ORG_ADMIN'>('LEARNER');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [collegeOrCompany, setCollegeOrCompany] = useState('');

  // Trainer specific
  const [teachingSpecialization, setTeachingSpecialization] = useState('Full-Stack Web & Cloud Architecture');
  const [yearsOfExperience, setYearsOfExperience] = useState('5');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  // Org Admin specific
  const [organizationSize, setOrganizationSize] = useState('50-250');
  const [industry, setIndustry] = useState('Technology & Cloud Services');

  // Course interest (for learner)
  const [selectedCourseId] = useState(courses[0]?.id || '');
  const [preferredBatch] = useState('Weekday Evening (7:30 PM - 9:00 PM IST)');
  const [trainingMode] = useState('Live Interactive Online');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [existingUserEmail, setExistingUserEmail] = useState<string | null>(null);
  const [isRedirectingToOtp, setIsRedirectingToOtp] = useState<boolean>(false);
  const [confirmedData, setConfirmedData] = useState<{
    userId?: string;
    email: string;
    verificationToken?: string;
    verificationUrl?: string;
    role: string;
    verified?: boolean;
    isExistingUser?: boolean;
    delivered?: boolean;
    deliveryError?: string;
  } | null>(null);

  const [isVerifyingNow, setIsVerifyingNow] = useState(false);

  // 6-digit OTP verification state
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [otpExpiry, setOtpExpiry] = useState(300);

  // Phone normalization & live validation
  const normalizePhone = (p: string) => {
    let cleaned = p.replace(/[\s\-\(\)\.]/g, '');
    if (cleaned.startsWith('+91')) cleaned = cleaned.slice(3);
    else if (cleaned.startsWith('91') && cleaned.length === 12) cleaned = cleaned.slice(2);
    else if (cleaned.startsWith('0') && cleaned.length === 11) cleaned = cleaned.slice(1);
    return cleaned;
  };
  const isPhoneValid = /^[6-9]\d{9}$/.test(normalizePhone(phone));

  // Prefill email if redirected from Login page
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const prefillReg = localStorage.getItem('sheks_lms_register_email');
      if (prefillReg) {
        setEmail(prefillReg);
        localStorage.removeItem('sheks_lms_register_email');
      }
    }
  }, []);

  // Cooldown timer
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setInterval(() => {
      setOtpCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  // Expiry timer
  useEffect(() => {
    if (otpExpiry <= 0) return;
    const timer = setInterval(() => {
      setOtpExpiry((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpExpiry]);

  // Password validation rules
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecial;
  const isPasswordMatch = password.length > 0 && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isPasswordValid) {
      setErrorMessage('Password must satisfy all security requirements (8+ characters, uppercase, lowercase, number, symbol).');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    setIsSubmitting(true);

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim() || (role === 'LEARNER' ? 'Learner' : role === 'TRAINER' ? 'Instructor' : 'Admin'),
      email: email.trim().toLowerCase(),
      password,
      confirmPassword,
      phone: phone.trim() || '7022615394',
      role,
      organizationName: collegeOrCompany.trim() || (role === 'ORG_ADMIN' ? `${firstName}'s Enterprise` : "SHEK's Global Platform"),
      teachingSpecialization: role === 'TRAINER' ? teachingSpecialization : undefined,
      yearsOfExperience: role === 'TRAINER' ? Number(yearsOfExperience) || 5 : undefined,
      portfolioUrl: role === 'TRAINER' ? portfolioUrl : undefined,
      organizationSize: role === 'ORG_ADMIN' ? organizationSize : undefined,
      industry: role === 'ORG_ADMIN' ? industry : undefined,
    };

    try {
      const regRes = await registerUser(payload);
      if (!regRes.success) {
        const errorMsg = regRes.error?.message || regRes.message || 'Registration failed';
        const isAlready =
          regRes.error?.code === 'USER_ALREADY_EXISTS' ||
          errorMsg.toLowerCase().includes('already registered') ||
          errorMsg.toLowerCase().includes('registered already') ||
          errorMsg.toLowerCase().includes('already');

        if (isAlready) {
          setExistingUserEmail(email.trim().toLowerCase());
          setErrorMessage('This email is registered already, login using OTP.');
        } else {
          setExistingUserEmail(null);
          setErrorMessage(errorMsg);
        }
        setIsSubmitting(false);
        return;
      }

      // Also record course interest registration if selected
      const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];
      if (selectedCourse && role === 'LEARNER') {
        try {
          await addRegistration({
            fullName: `${firstName} ${lastName}`.trim(),
            email: email.trim(),
            phone: phone.trim() || '7022615394',
            collegeOrCompany: collegeOrCompany.trim(),
            courseId: selectedCourse.id,
            courseTitle: selectedCourse.title,
            coursePrice: selectedCourse.price,
            preferredBatch,
            trainingMode,
          });
        } catch {}
      }

      setConfirmedData({
        userId: regRes.data?.userId,
        email: email.trim(),
        verificationToken: regRes.data?.verificationToken,
        verificationUrl: regRes.data?.verificationUrl,
        role,
        delivered: Boolean(regRes.data?.delivered),
        deliveryError: regRes.data?.deliveryError,
      });
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error occurred while contacting registration server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginUsingOtp = async () => {
    const targetEmail = existingUserEmail || email.trim();
    if (!targetEmail) return;
    setIsRedirectingToOtp(true);
    setOtpError('');
    setOtpSuccess('');
    try {
      await resendOtp(targetEmail, true);
    } catch {}
    setConfirmedData({
      email: targetEmail,
      role,
      isExistingUser: true,
    });
    setOtpSuccess(`A fresh 6-digit verification code has been dispatched to ${targetEmail}.`);
    setIsRedirectingToOtp(false);
  };

  const handleOtpDigitChange = (index: number, val: string) => {
    if (val.length > 1) {
      const clean = val.replace(/\D/g, '').slice(0, 6).split('');
      if (clean.length > 0) {
        const next = [...otpDigits];
        clean.forEach((d, i) => {
          if (i < 6) next[i] = d;
        });
        setOtpDigits(next);
        const nextIdx = Math.min(clean.length, 5);
        otpInputRefs.current[nextIdx]?.focus();
      }
      return;
    }
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtpSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6 || !confirmedData?.email) {
      setOtpError('Please enter all 6 digits of the verification code.');
      return;
    }
    setIsVerifyingOtp(true);
    setOtpError('');
    setOtpSuccess('');

    try {
      const res = await verifyOtp(confirmedData.email, code);
      if (res.success) {
        setOtpSuccess('Email verified successfully! Logging you in automatically...');
        setConfirmedData((prev) => (prev ? { ...prev, verified: true } : null));

        if (password) {
          try {
            await loginWithEmail(confirmedData.email, password);
          } catch {}
        }

        // Navigate immediately to portal dashboard for the user's role
        setTimeout(() => {
          setActiveNavTab('portal');
        }, 500);
        return;
      } else {
        setOtpError(res.error?.message || 'Invalid or expired 6-digit OTP code.');
      }
    } catch {
      setOtpError('Network error connecting to verification service.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResendOtpSubmit = async () => {
    if (!confirmedData?.email || otpCooldown > 0) return;
    setIsResendingOtp(true);
    setOtpError('');

    try {
      const res = await resendOtp(confirmedData.email);
      if (res.success) {
        setOtpSuccess(
          res.data?.delivered
            ? 'A fresh 6-digit verification code has been delivered to your email.'
            : 'A fresh 6-digit verification code has been dispatched to your email.'
        );
        setConfirmedData((prev) => (prev ? { ...prev, delivered: true, deliveryError: undefined } : null));
        setOtpCooldown(60);
        setOtpExpiry(300);
        setOtpDigits(['', '', '', '', '', '']);
        otpInputRefs.current[0]?.focus();
      } else {
        setOtpError(res.error?.message || 'Failed to resend code. Please wait.');
      }
    } catch {
      setOtpError('Failed to connect to verification server.');
    } finally {
      setIsResendingOtp(false);
    }
  };

  const handleQuickVerify = async () => {
    if (!confirmedData?.verificationToken) return;
    setIsVerifyingNow(true);
    try {
      const res = await verifyEmail(confirmedData.verificationToken);
      if (res.success) {
        setConfirmedData((prev) => (prev ? { ...prev, verified: true } : null));
        if (password) {
          try {
            await loginWithEmail(confirmedData.email, password);
          } catch {}
        }
        setTimeout(() => {
          setActiveNavTab('portal');
        }, 500);
        return;
      } else {
        setErrorMessage(res.error?.message || 'Failed to verify token');
      }
    } catch {
      setErrorMessage('Verification network error');
    } finally {
      setIsVerifyingNow(false);
    }
  };

  const formatOtpSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-10 py-4">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-8 sm:p-12 border border-slate-800 shadow-xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-400/50 bg-black shrink-0">
              <img
                src={DEVELOPER_INFO.logoUrl}
                alt="SHEK's LMS Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Multi-Role Registration &middot; Subsidized &lt; ₹800/Track</span>
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Create Your SHEK'sLMS Account
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-amber-200/90 font-serif italic">
            "{DEVELOPER_INFO.motto}"
          </p>
          <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
            Register as a <strong>Learner</strong>, <strong>Trainer</strong>, or <strong>Organization Owner</strong>. Every registration creates a secure MongoDB record protected by bcrypt hashing and cryptographic token verification.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Content: Form or Confirmation Card */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-10">
          {confirmedData ? (
            <div className="space-y-6 text-center py-4 animate-in fade-in zoom-in-95">
              {confirmedData.isExistingUser ? (
                <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-left flex items-start gap-3 shadow-xs">
                  <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-extrabold text-sm text-amber-950">
                      🔑 This email is registered already, login using OTP.
                    </p>
                    <p className="text-amber-800">
                      An active account for <strong>{confirmedData.email}</strong> is already registered. A six-digit OTP has been dispatched to your email. Enter it below to sign in instantly!
                    </p>
                  </div>
                </div>
              ) : confirmedData.delivered === false ? (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-left flex items-start gap-3 shadow-xs">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-extrabold text-sm text-amber-950">
                      ⚠️ Account Created &middot; Verification Email Delivery Notice
                    </p>
                    <p className="text-amber-900">
                      Your account for <strong>{confirmedData.email}</strong> was saved in MongoDB. However, our email service reported: <em>{confirmedData.deliveryError || 'SMTP connection timeout or pending delivery'}</em>.
                    </p>
                    <p className="text-[11px] text-amber-800">
                      Please click <strong>Resend 6-Digit OTP</strong> below to retry dispatching to your inbox.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-left flex items-start gap-3 shadow-xs">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-extrabold text-sm text-emerald-950">
                      ✅ Registration Successful &middot; Verification Email Dispatched!
                    </p>
                    <p className="text-emerald-800">
                      Your account has been securely created in MongoDB. A six-digit verification code has been dispatched to <strong>{confirmedData.email}</strong> via Gmail SMTP.
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Please check your inbox (and spam/promotions folder). Enter your 6-digit code below to activate your account.
                    </p>
                  </div>
                </div>
              )}

              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/30 mx-auto flex items-center justify-center shadow-md">
                <KeyRound className="w-7 h-7" />
              </div>

              <div>
                <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">
                  Step 2: Enter Verification Code
                </span>
                <h2 className="text-2xl font-black text-slate-900 mt-1">
                  Activate Your Account
                </h2>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Enter the 6-digit code sent to <strong className="text-slate-900 font-mono">{confirmedData.email}</strong>.
                </p>
              </div>

              {otpError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 text-left flex items-start gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{otpError}</span>
                </div>
              )}

              {otpSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 text-left flex items-start gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{otpSuccess}</span>
                </div>
              )}

              {confirmedData.verified ? (
                <div className="space-y-4 animate-in fade-in p-6 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-emerald-950">Email Verified &amp; Account Activated!</h3>
                    <p className="text-xs text-emerald-700 mt-1">
                      Your identity has been authenticated in MongoDB. You may now sign in.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveNavTab('portal')}
                    className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>Enter LMS Dashboard Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleVerifyOtpSubmit} className="space-y-6 pt-2">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-slate-700">6-Digit Code</span>
                      <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-500" />
                        Expires: <strong className="text-slate-700">{formatOtpSeconds(otpExpiry)}</strong>
                      </span>
                    </div>

                    <div className="flex justify-center gap-2 sm:gap-3">
                      {otpDigits.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={(el) => { otpInputRefs.current[idx] = el; }}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={6}
                          value={digit}
                          onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                          className="w-11 h-13 sm:w-13 sm:h-14 text-center text-xl font-bold font-mono rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs transition-all"
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isVerifyingOtp || otpDigits.join('').length !== 6}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isVerifyingOtp ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Verifying Code...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Verify &amp; Activate Account</span>
                      </>
                    )}
                  </button>

                  <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-100">
                    <span className="text-slate-500">Didn't receive the email code?</span>
                    <button
                      type="button"
                      disabled={isResendingOtp || otpCooldown > 0}
                      onClick={handleResendOtpSubmit}
                      className="font-bold text-amber-600 hover:text-amber-700 disabled:text-slate-400 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${isResendingOtp ? 'animate-spin' : ''}`} />
                      <span>{otpCooldown > 0 ? `Resend in ${otpCooldown}s` : 'Resend Code'}</span>
                    </button>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                    <button
                      type="button"
                      onClick={handleQuickVerify}
                      disabled={isVerifyingNow}
                      className="text-blue-600 hover:underline font-semibold cursor-pointer"
                    >
                      {isVerifyingNow ? 'Verifying with token...' : 'Or click here to activate via token'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveNavTab('login')}
                      className="text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
                    >
                      Return to Sign In
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Role Switcher */}
              <div>
                <label className="block text-xs font-bold text-slate-900 mb-2">
                  Select Your Account Role <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setRole('LEARNER')}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                      role === 'LEARNER' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 text-blue-600" />
                    <span>Student / Learner</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('TRAINER')}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                      role === 'TRAINER' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Briefcase className="w-4 h-4 text-emerald-600" />
                    <span>Technical Trainer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('ORG_ADMIN')}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                      role === 'ORG_ADMIN' ? 'bg-white text-purple-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Building className="w-4 h-4 text-purple-600" />
                    <span>Org Owner</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  {role === 'LEARNER' && 'Learners get personal study dashboards, quiz attempts, and course enrollment.'}
                  {role === 'TRAINER' && 'Trainers receive Studio access to author courses, quizzes, and evaluate students.'}
                  {role === 'ORG_ADMIN' && 'Org Admins manage multi-tenant staff rosters, cohorts, and seat licenses.'}
                </p>
              </div>

              {/* Error display */}
              {existingUserEmail ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border-2 border-amber-400 text-amber-950 space-y-3 animate-in fade-in shadow-xs">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-extrabold text-sm text-amber-950">
                        This email is registered already, login using OTP.
                      </p>
                      <p className="text-xs text-amber-800 leading-relaxed">
                        An active account with <strong>{existingUserEmail}</strong> already exists in SHEK'sLMS. You don't need to register again. You can sign in immediately using a 6-digit OTP code sent to your email.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:pl-8">
                    <button
                      type="button"
                      onClick={handleLoginUsingOtp}
                      disabled={isRedirectingToOtp}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs flex items-center gap-2 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4 text-slate-950" />
                      <span>{isRedirectingToOtp ? 'Sending OTP Code...' : 'Login Using OTP'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveNavTab('login')}
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 font-bold text-xs transition-all cursor-pointer"
                    >
                      Sign In with Password
                    </button>
                  </div>
                </div>
              ) : errorMessage ? (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2.5 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <p className="font-medium">{errorMessage}</p>
                </div>
              ) : null}

              {/* Personal Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. Rahul"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Last Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Sharma"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Mobile Number (India +91) <span className="text-rose-500">*</span>
                    </label>
                    {phone.trim() && (
                      <span className={`text-[10px] font-bold ${isPhoneValid ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {isPhoneValid ? '✓ Valid Indian Mobile' : '10 digits (6-9 prefix)'}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Phone className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${isPhoneValid ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 9845123456"
                      className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:ring-2 transition-all ${
                        !phone.trim()
                          ? 'border-slate-200 focus:ring-blue-500'
                          : isPhoneValid
                          ? 'border-emerald-300 bg-emerald-50/20 focus:ring-emerald-500'
                          : 'border-amber-300 bg-amber-50/20 focus:ring-amber-500'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Organization or College */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {role === 'LEARNER' ? 'College / University / Employer' : role === 'TRAINER' ? 'Current Institution / Enterprise' : 'Organization / Company Name'} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={collegeOrCompany}
                    onChange={(e) => setCollegeOrCompany(e.target.value)}
                    placeholder={
                      role === 'LEARNER'
                        ? 'e.g. BMS College of Engineering or Infosys'
                        : role === 'TRAINER'
                        ? 'e.g. CloudScale Learning Academy'
                        : 'e.g. Acme Tech Solutions Pvt Ltd'
                    }
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Role-Specific Fields */}
              {role === 'TRAINER' && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 space-y-3 animate-in fade-in text-xs">
                  <p className="font-bold text-emerald-900">Trainer Credentials &amp; Verification</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Teaching Specialization</label>
                      <input
                        type="text"
                        value={teachingSpecialization}
                        onChange={(e) => setTeachingSpecialization(e.target.value)}
                        placeholder="e.g. Cloud & DevOps"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Years of Industry Experience</label>
                      <input
                        type="number"
                        min="1"
                        max="40"
                        value={yearsOfExperience}
                        onChange={(e) => setYearsOfExperience(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Portfolio or LinkedIn URL</label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                </div>
              )}

              {role === 'ORG_ADMIN' && (
                <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200/70 space-y-3 animate-in fade-in text-xs">
                  <p className="font-bold text-purple-900">Organization Tenant Configuration</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Organization Size</label>
                      <select
                        value={organizationSize}
                        onChange={(e) => setOrganizationSize(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="1-50">1 - 50 Employees</option>
                        <option value="50-250">50 - 250 Employees</option>
                        <option value="250-1000">250 - 1,000 Employees</option>
                        <option value="1000+">1,000+ Enterprise Scale</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Industry Domain</label>
                      <input
                        type="text"
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                        placeholder="e.g. Financial Services, Healthcare"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Password Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Password Requirements Checklist */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <p className="font-bold text-slate-700 text-[11px]">Password Security Requirements:</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[10px]">
                  <span className={`flex items-center gap-1 ${hasMinLength ? 'text-emerald-700 font-bold' : 'text-slate-400'}`}>
                    <Check className="w-3 h-3" /> 8+ Characters
                  </span>
                  <span className={`flex items-center gap-1 ${hasUppercase ? 'text-emerald-700 font-bold' : 'text-slate-400'}`}>
                    <Check className="w-3 h-3" /> Uppercase Letter
                  </span>
                  <span className={`flex items-center gap-1 ${hasLowercase ? 'text-emerald-700 font-bold' : 'text-slate-400'}`}>
                    <Check className="w-3 h-3" /> Lowercase Letter
                  </span>
                  <span className={`flex items-center gap-1 ${hasNumber ? 'text-emerald-700 font-bold' : 'text-slate-400'}`}>
                    <Check className="w-3 h-3" /> Number (0-9)
                  </span>
                  <span className={`flex items-center gap-1 ${hasSpecial ? 'text-emerald-700 font-bold' : 'text-slate-400'}`}>
                    <Check className="w-3 h-3" /> Special Symbol (!@#$)
                  </span>
                  <span className={`flex items-center gap-1 ${isPasswordMatch ? 'text-emerald-700 font-bold' : 'text-slate-400'}`}>
                    <Check className="w-3 h-3" /> Passwords Match
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isPasswordValid || !isPasswordMatch}
                className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Registering Account in MongoDB...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account &amp; Generate Verification Token</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="text-center text-xs text-slate-500">
                <span>Already have a verified account? </span>
                <button
                  type="button"
                  onClick={() => setActiveNavTab('login')}
                  className="text-blue-600 font-bold hover:underline cursor-pointer"
                >
                  Sign In →
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Column: Platform Features & Guarantee */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white p-6 rounded-3xl border border-slate-800 shadow-md space-y-4">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
              Founder Commitment
            </span>
            <h3 className="text-lg font-bold leading-tight">All Tracks Subsidized strictly Below ₹800</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Industrial capstones, operating systems, full-stack microservices, and DSA placement bootcamps made affordable for every student and college in India.
            </p>
            <div className="pt-3 border-t border-slate-800 text-xs space-y-2 text-slate-300">
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>MongoDB production persistence</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Bcrypt hash password encryption</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>24-Hour SHA-256 token verification</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Strict multi-role access control</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
