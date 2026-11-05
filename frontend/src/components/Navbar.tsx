import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { ActiveNavTab } from '../context/AppContext';
import type { UserRole } from '../types';
import {
  GraduationCap,
  Shield,
  Briefcase,
  Flame,
  Award,
  ChevronDown,
  Building,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
  Bell,
  Search,
  Calendar,
  Video,
  BookOpen,
  CheckCircle2,
  Phone,
  Layers,
  Sparkles,
  HelpCircle,
  Mail,
  Zap,
} from 'lucide-react';

interface NavbarProps {
  onOpenDemoInfo: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenDemoInfo }) => {
  const {
    activeNavTab,
    setActiveNavTab,
    isLoggedIn,
    currentUser,
    currentRole,
    switchRole,
    logout,
    gamification,
    notifications,
    markNotificationAsRead,
    clearAllNotifications,
    courses,
    setActiveCoursePlayerId,
    portalSubTab,
    navigateToLearnerPortal,
  } = useApp();

  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const filteredNavCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const learnerDisplayName =
    currentUser && currentRole === 'LEARNER'
      ? `${currentUser.firstName} ${currentUser.lastName}`
      : 'Husenappa H';

  const roles: { role: UserRole; label: string; icon: any; color: string }[] = [
    { role: 'SUPER_ADMIN', label: 'Super Admin (Shekanna H)', icon: Shield, color: 'text-purple-600 bg-purple-50' },
    { role: 'ORG_ADMIN', label: 'Org Admin (Vikram Rao)', icon: Building, color: 'text-blue-600 bg-blue-50' },
    { role: 'TRAINER', label: 'Trainer (Ananya Iyer)', icon: Briefcase, color: 'text-emerald-600 bg-emerald-50' },
    { role: 'LEARNER', label: `Learner (${learnerDisplayName})`, icon: GraduationCap, color: 'text-amber-600 bg-amber-50' },
  ];

  const currentRoleConfig = roles.find((r) => r.role === currentRole) || roles[3];

  // The 12 Mandatory Navigation Items (Priority 3)
  const mainNavItems: { id: ActiveNavTab; label: string; icon?: any; badge?: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Us' },
    { id: 'portal', label: 'Dashboard' },
    { id: 'courses', label: 'Courses' },
    { id: 'syllabus', label: 'Syllabus' },
    { id: 'projects', label: 'Projects' },
    { id: 'take-quiz', label: 'Take Quiz', badge: 'Free' },
    { id: 'mock-interview', label: 'Mock Interview' },
    { id: 'exams', label: 'Exams' },
    { id: 'certificates', label: 'Certificates' },
    { id: 'contact', label: 'Contact Us' },
  ];

  const handleNavClick = (tabId: ActiveNavTab) => {
    setActiveCoursePlayerId(null);
    if (tabId === 'portal' && !isLoggedIn) {
      setActiveNavTab('login');
    } else {
      setActiveNavTab(tabId);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* 1. Top Announcement Bar */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white text-[11px] py-1 px-4 border-b border-amber-500/20">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-bold">✨ Official Platform:</span>
            <span className="font-semibold text-slate-200">www.shekslms.com</span>
            <span className="hidden sm:inline text-slate-400">| Winter 2026 Admissions Open &middot; All Tracks &lt; ₹800</span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <a
              href="https://wa.me/917022615394"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300 hover:text-amber-200 font-bold flex items-center gap-1"
            >
              <Phone className="w-3 h-3 text-emerald-400" />
              <span>WhatsApp: +91 7022615394</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Main Branding & Actions Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Platform Title */}
          <div
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-500/50 shadow-md shadow-amber-500/10 group-hover:scale-105 transition-transform bg-black flex items-center justify-center shrink-0">
              <img
                src="/assets/sheks-logo.jpg"
                alt="SHEK's LMS Gold Emblem"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-slate-900">
                  SHEK's<span className="text-amber-600">LMS</span>
                </span>
                <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300/60 hidden md:inline-block">
                  Subsidized &lt; ₹800
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                Founder: Shekanna H &middot; +91 7022615394
              </p>
            </div>
          </div>

          {/* Quick Search Input */}
          <div className="hidden md:flex items-center flex-1 max-w-xs relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Search courses, OS, DSA... (Ctrl+K)"
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-100 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 placeholder-slate-400 transition-all"
            />

            {/* Quick Search Dropdown */}
            {searchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 max-h-80 overflow-y-auto">
                <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100 text-[10px] font-bold text-slate-400">
                  <span>Results ({filteredNavCourses.length})</span>
                  <button onClick={() => setSearchOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-3 h-3" />
                  </button>
                </div>
                {filteredNavCourses.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setActiveCoursePlayerId(c.id);
                      setActiveNavTab('portal');
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs space-y-0.5"
                  >
                    <p className="font-bold text-slate-900 truncate">{c.title}</p>
                    <p className="text-[10px] text-slate-500">{c.category} &bull; {c.price}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2.5">
            {/* Gamification Streak & Points (for authenticated learner) */}
            {isLoggedIn && currentRole === 'LEARNER' && (
              <div
                onClick={() => handleNavClick('portal')}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-amber-50 border border-transparent hover:border-amber-200 text-xs cursor-pointer transition-all shadow-2xs hover:scale-105 active:scale-95"
                title="View Learning Streak Badges & Daily Puzzles in Learner Portal"
              >
                <div className="flex items-center gap-1 text-orange-600 font-bold">
                  <Flame className="w-3.5 h-3.5 fill-orange-500 animate-pulse" />
                  <span>{gamification.currentStreak}d Streak</span>
                </div>
                <span className="text-slate-300">|</span>
                <div className="flex items-center gap-1 text-purple-600 font-bold" title="Points">
                  <Award className="w-3.5 h-3.5" />
                  <span>{gamification.points} pts</span>
                </div>
              </div>
            )}

            {/* In-App Notifications Bell */}
            {isLoggedIn && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                  className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 relative cursor-pointer"
                  title="Notifications & Reminders"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                  )}
                </button>

                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 text-xs space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="font-bold text-slate-800">Notifications ({unreadCount})</span>
                      <button
                        onClick={clearAllNotifications}
                        className="text-[10px] text-blue-600 hover:underline"
                      >
                        Mark all as read
                      </button>
                    </div>
                    <div className="max-h-60 overflow-y-auto space-y-1.5">
                      {notifications.slice(0, 4).map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationAsRead(n.id)}
                          className={`p-2.5 rounded-xl cursor-pointer ${n.isRead ? 'bg-white' : 'bg-blue-50/60'}`}
                        >
                          <p className="font-bold text-slate-900 text-[11px]">{n.title}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Demo Login / Fast Role Switcher Dropdown */}
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                title="Demo Login: Switch test accounts without credentials"
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 cursor-pointer shadow-xs transition-all hover:border-slate-300 ${currentRoleConfig.color}`}
              >
                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 text-[10px] font-black uppercase tracking-wider border border-amber-500/30 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                  <span>Demo Login:</span>
                </span>
                <span className="font-semibold text-slate-800">{currentRole}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2.5 z-50 space-y-1 text-xs animate-in fade-in zoom-in-95">
                  <div className="px-2 py-1.5 border-b border-slate-100 mb-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        <span>Demo Login Mode</span>
                      </span>
                      <span className="text-[9px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                        1-Click Role Switch
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                      Quickly preview role-specific portals without entering credentials:
                    </p>
                  </div>

                  {roles.map((r) => {
                    const RoleIcon = r.icon;
                    const isSelected = currentRole === r.role;
                    return (
                      <button
                        key={r.role}
                        onClick={() => {
                          switchRole(r.role);
                          setRoleDropdownOpen(false);
                        }}
                        className={`w-full p-2 rounded-xl text-left font-semibold flex items-center justify-between cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-slate-100 font-bold text-slate-900 ring-1 ring-slate-300/60'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <RoleIcon className={`w-3.5 h-3.5 shrink-0 ${r.color.split(' ')[0]}`} />
                          <div className="truncate">
                            <span className="text-xs">{r.label}</span>
                            <span className="ml-1 text-[9px] px-1 py-0.2 rounded bg-amber-50 text-amber-700 border border-amber-200 font-mono">
                              Demo
                            </span>
                          </div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
                      </button>
                    );
                  })}

                  <div className="mt-2 pt-2 border-t border-slate-100 px-2 text-[10px] text-slate-400 leading-snug">
                    <span>For live accounts, use </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRoleDropdownOpen(false);
                        setActiveNavTab('login');
                      }}
                      className="text-blue-600 font-bold hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                    <span> with your email &amp; password.</span>
                  </div>
                </div>
              )}
            </div>

            {/* Authentication Action (Item 12: Login/Register vs Authenticated Profile) */}
            {isLoggedIn ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('portal')}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">My Dashboard</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveNavTab('login')}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNavTab('register')}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                >
                  Register
                </button>
              </div>
            )}

            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* 3. Secondary Navigation Row: The 11 Public/Portal Items (Priority 3) */}
        <nav className="hidden lg:flex items-center gap-1 py-1.5 border-t border-slate-100 overflow-x-auto no-scrollbar">
          {mainNavItems.map((item) => {
            const isActive = activeNavTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${
                    isActive ? 'bg-white text-blue-700' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 4. Responsive Mobile Drawer Menu (Shows all 12 items with zero overflow) */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[105px] bottom-0 bg-slate-950/40 backdrop-blur-xs z-50 flex flex-col justify-start">
          <div className="bg-white border-b border-slate-200 shadow-2xl p-5 space-y-3 max-h-[85vh] overflow-y-auto animate-in slide-in-from-top-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Main Navigation (12 Mandatory Portals)
            </span>

            <div className="grid grid-cols-2 gap-1.5">
              {mainNavItems.map((item) => {
                const isActive = activeNavTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`p-2.5 rounded-xl text-left text-xs font-bold transition-all flex items-center justify-between ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 font-black">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Mobile Auth / Profile Item 12 */}
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {isLoggedIn ? (
                <div className="flex items-center justify-between">
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">{currentUser?.firstName} {currentUser?.lastName}</p>
                    <p className="text-[10px] text-slate-500 font-mono">{currentUser?.email}</p>
                  </div>
                  <button
                    onClick={logout}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs hover:bg-rose-100"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setActiveNavTab('login');
                      setMobileMenuOpen(false);
                    }}
                    className="p-2.5 rounded-xl border border-slate-200 text-slate-800 font-bold text-xs text-center"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setActiveNavTab('register');
                      setMobileMenuOpen(false);
                    }}
                    className="p-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs text-center shadow-xs"
                  >
                    Register Account
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Demo Login Switcher */}
            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <span className="text-[10px] font-black text-amber-600 uppercase tracking-wider block flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>Demo Login (Quick Role Switch)</span>
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {roles.map((r) => (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => {
                      switchRole(r.role);
                      setMobileMenuOpen(false);
                    }}
                    className={`p-2 rounded-xl text-left text-[11px] font-semibold border flex items-center justify-between ${
                      currentRole === r.role
                        ? 'border-amber-400 bg-amber-50 text-amber-950 font-bold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{r.role} (Demo)</span>
                    {currentRole === r.role && <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
