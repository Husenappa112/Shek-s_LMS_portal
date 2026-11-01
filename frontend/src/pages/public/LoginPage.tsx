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
  User,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import type { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const { loginWithEmail, loginAsCustomUser, loginAs, courses } = useApp();

  // Mode: 'role-select' | 'custom-learner' | 'custom-trainer' | 'custom-org' | 'quick-email'
  const [loginMode, setLoginMode] = useState<'learner' | 'trainer' | 'org_admin' | 'email'>('learner');

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orgOrCollege, setOrgOrCollege] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');
  const [rememberMe, setRememberMe] = useState(true);

  // Quick 1-Click Role Login
  const handleRoleSelect = (role: UserRole) => {
    loginAs(role);
  };

  // Custom User Login Form Submit
  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    if (loginMode === 'learner') {
      loginAsCustomUser({
        name: fullName || 'New Learner',
        email: email.trim(),
        role: 'LEARNER',
        organizationName: orgOrCollege || "SHEK's Learning Network",
        department: 'Engineering & Technology',
      });
    } else if (loginMode === 'trainer') {
      loginAsCustomUser({
        name: fullName || 'Technical Instructor',
        email: email.trim(),
        role: 'TRAINER',
        organizationName: orgOrCollege || 'SHEK\'s Academic Faculty',
        department: 'L&D Curriculum & Mentorship',
      });
    } else if (loginMode === 'org_admin') {
      loginAsCustomUser({
        name: fullName || 'Enterprise Administrator',
        email: email.trim(),
        role: 'ORG_ADMIN',
        organizationName: orgOrCollege || 'Enterprise Global Systems',
        department: 'People Operations & Engineering Leadership',
      });
    } else {
      loginWithEmail(email, password);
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
                3 Distinct LMS Portals
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                Unified Portal Gateway
              </h2>
              <p className="text-xs text-amber-200/80 font-serif italic mt-1">
                "{DEVELOPER_INFO.motto}"
              </p>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Log in as a <strong>Learner</strong>, <strong>Trainer</strong>, or <strong>Org Owner</strong>. Create and sign in as your own custom profile with real-time dataset isolation.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-800 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" />
                <span><strong>Student Portal:</strong> Study streaks, exams, and certificates</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-4 h-4 text-emerald-400 shrink-0" />
                <span><strong>Trainer Studio:</strong> TalentCraft AI course &amp; quiz authoring</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Building className="w-4 h-4 text-blue-400 shrink-0" />
                <span><strong>Org Owner Console:</strong> Multi-tenant analytics &amp; audit</span>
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
                {DEVELOPER_INFO.name} ({DEVELOPER_INFO.gender})
              </p>
              <p className="text-[10px] text-amber-400 font-medium">Founder &amp; Chief Architect</p>
              <p className="flex items-center gap-1.5 mt-0.5 text-slate-300">
                <Phone className="w-3 h-3 text-amber-400" />
                <span>{DEVELOPER_INFO.phone}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Role Selector & Dynamic Sign-In Form */}
        <div className="md:col-span-7 p-6 sm:p-10 space-y-6">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Access Your LMS Portal</h3>
            <p className="text-xs text-slate-500 mt-1">
              Select your role to sign in or register as a fresh user. All tracks subsidized below ₹800.
            </p>
          </div>

          {/* 3 Main Role Portals Switcher */}
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => setLoginMode('learner')}
              className={`py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 ${
                loginMode === 'learner'
                  ? 'bg-white text-amber-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-amber-600" />
              <span>Learner</span>
            </button>

            <button
              type="button"
              onClick={() => setLoginMode('trainer')}
              className={`py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 ${
                loginMode === 'trainer'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-4 h-4 text-emerald-600" />
              <span>Trainer</span>
            </button>

            <button
              type="button"
              onClick={() => setLoginMode('org_admin')}
              className={`py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 ${
                loginMode === 'org_admin'
                  ? 'bg-white text-blue-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building className="w-4 h-4 text-blue-600" />
              <span>Org Owner</span>
            </button>
          </div>

          {/* Quick 1-Click Sign-In: Husenappa H (MongoDB Driver Active) */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white shadow-md border border-amber-400/40 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl overflow-hidden border border-amber-400/70 shrink-0 bg-black shadow-xs">
                <img
                  src="/assets/developer-shekanna.jpg"
                  alt="Husenappa H"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-extrabold text-sm text-white">Husenappa H</p>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                    ● MongoDB Synced
                  </span>
                </div>
                <p className="text-[11px] text-amber-300 font-mono">hhusenappa112@gmail.com</p>
                <p className="text-[10px] text-slate-300">Bangalore Campus · Phone: 7022615394</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => loginWithEmail('hhusenappa112@gmail.com')}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-all shadow-md flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-slate-950" />
              <span>1-Click Sign In (Husenappa)</span>
            </button>
          </div>

          {/* Dynamic Registration & Login Form (Creates NEW User) */}
          <form onSubmit={handleCustomSubmit} className="space-y-4">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <p className="font-bold text-slate-800 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>
                  {loginMode === 'learner' && 'Logging in as: Student / Learner'}
                  {loginMode === 'trainer' && 'Logging in as: Instructor / Trainer'}
                  {loginMode === 'org_admin' && 'Logging in as: Organization Owner / Admin'}
                </span>
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Enter your details to generate your own personalized account (no pre-existing account required).
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={
                    loginMode === 'learner'
                      ? 'e.g. Ramesh Kumar'
                      : loginMode === 'trainer'
                      ? 'e.g. Dr. Rajesh Sharma'
                      : 'e.g. Sunita Mehta'
                  }
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. yourname@gmail.com or company email"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {loginMode === 'learner'
                  ? 'College Name / Current Company'
                  : loginMode === 'trainer'
                  ? 'Teaching Domain / Specialization'
                  : 'Company / Organization Name'}
              </label>
              <input
                type="text"
                value={orgOrCollege}
                onChange={(e) => setOrgOrCollege(e.target.value)}
                placeholder={
                  loginMode === 'learner'
                    ? 'e.g. BMS College of Engineering / Infosys'
                    : loginMode === 'trainer'
                    ? 'e.g. Cloud & DevOps Architecture'
                    : 'e.g. Acme CloudScale Solutions Pvt Ltd'
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
              />
            </div>

            {loginMode === 'learner' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Enrolled Target Course
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} — {c.price}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <span className="text-[11px] text-slate-400">(Optional for trial access)</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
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
                <span>Remember this workstation session</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                Enter as {loginMode === 'learner' ? 'Learner' : loginMode === 'trainer' ? 'Trainer' : 'Org Owner'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Super Admin Login (Founder Shekanna H) */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-slate-500 font-medium">Platform Founder &amp; Master Admin:</span>
            <button
              type="button"
              onClick={() => handleRoleSelect('SUPER_ADMIN')}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-950 text-purple-200 hover:bg-purple-900 border border-purple-800 transition-colors flex items-center gap-2"
            >
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              <span>Super Admin (Shekanna H)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
