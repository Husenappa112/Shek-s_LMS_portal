import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { API_BASE_URL } from '../services/api';
import type {
  User,
  UserRole,
  Course,
  Enrollment,
  GamificationProfile,
  InterviewSchedule,
  ScheduledExam,
  ProjectSubmission,
  AppNotification,
  SkillCompetency,
  AuditLog,
  CourseDiscussion,
  CourseRegistration,
} from '../types';
import {
  DEMO_USERS,
  INITIAL_COURSES,
  INITIAL_INTERVIEWS,
  INITIAL_EXAMS,
  INITIAL_PROJECT_SUBMISSIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SKILLS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DISCUSSIONS,
  INITIAL_REGISTRATIONS,
} from '../data/mockData';

export type ActiveNavTab =
  | 'home'
  | 'about'
  | 'portal'
  | 'courses'
  | 'syllabus'
  | 'projects'
  | 'take-quiz'
  | 'mock-interview'
  | 'exams'
  | 'certificates'
  | 'contact'
  | 'register'
  | 'login'
  | 'verify-email'
  | 'reset-password';

export type { UserRole };

export type PortalSubTab =
  | 'overview'
  | 'courses'
  | 'quiz'
  | 'interviews'
  | 'exams'
  | 'projects'
  | 'certificates'
  | 'simulation'
  | 'catalog'
  | 'webinars'
  | 'discussions';

interface AppContextType {
  activeNavTab: ActiveNavTab;
  setActiveNavTab: (tab: ActiveNavTab, options?: { replace?: boolean }) => void;
  portalSubTab: PortalSubTab;
  setPortalSubTab: (tab: PortalSubTab) => void;
  navigateToLearnerPortal: (tab?: PortalSubTab) => void;
  isLoggedIn: boolean;
  currentUser: User | null;
  currentRole: UserRole;
  switchRole: (role: UserRole) => void;
  loginAs: (role: UserRole) => void;
  loginWithEmail: (email: string, password?: string) => Promise<{ success: boolean; message?: string; error?: any }>;
  registerUser: (formData: any) => Promise<{ success: boolean; message?: string; data?: any; error?: any }>;
  verifyOtp: (email: string, otp: string) => Promise<{ success: boolean; message?: string; data?: any; error?: any }>;
  resendOtp: (email: string, isLogin?: boolean) => Promise<{ success: boolean; message?: string; data?: any; error?: any }>;
  sendLoginOtp: (email: string) => Promise<{ success: boolean; message?: string; data?: any; error?: any }>;
  verifyEmail: (token: string) => Promise<{ success: boolean; message?: string; data?: any; error?: any }>;
  resendVerification: (email: string) => Promise<{ success: boolean; message?: string; data?: any; error?: any }>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; message?: string; error?: any; delivered?: boolean }>;
  resetPassword: (token: string, newPassword: string) => Promise<{ success: boolean; message?: string; error?: any }>;
  submitContactInquiry: (formData: any) => Promise<{ success: boolean; message?: string; error?: any; data?: any }>;
  loginAsCustomUser: (params: {
    name: string;
    email: string;
    role: UserRole;
    organizationName?: string;
    department?: string;
    phone?: string;
  }) => void;
  logout: () => void;
  courses: Course[];
  registrations: CourseRegistration[];
  addRegistration: (reg: Omit<CourseRegistration, 'id' | 'registeredAt' | 'status'>) => Promise<CourseRegistration>;
  enrollments: Enrollment[];
  setEnrollments: React.Dispatch<React.SetStateAction<Enrollment[]>>;
  syncUserEnrollments: (email?: string, tokenOverride?: string | null) => Promise<void>;
  gamification: GamificationProfile;
  interviews: InterviewSchedule[];
  exams: ScheduledExam[];
  projectSubmissions: ProjectSubmission[];
  notifications: AppNotification[];
  markNotificationAsRead: (id: string) => void;
  clearAllNotifications: () => void;
  skills: SkillCompetency[];
  auditLogs: AuditLog[];
  discussions: CourseDiscussion[];
  addDiscussion: (discussion: Omit<CourseDiscussion, 'id' | 'timestamp' | 'upvotes' | 'repliesCount'>) => void;
  upvoteDiscussion: (id: string) => void;
  enrollInCourse: (courseId: string) => void;
  updateLessonProgress: (courseId: string, lessonId: string, isCompleted: boolean) => void;
  activeCoursePlayerId: string | null;
  setActiveCoursePlayerId: (id: string | null, options?: { replace?: boolean }) => void;
  addCourse: (course: Course) => void;
  submitProject: (submission: Omit<ProjectSubmission, 'id' | 'submittedDate' | 'status'>) => void;
  authModalType: 'login' | 'signup' | null;
  setAuthModalType: (type: 'login' | 'signup' | null) => void;
  reminderModalOpen: boolean;
  setReminderModalOpen: (open: boolean) => void;
  reminderSettings: {
    enabled: boolean;
    time: string;
    times: string[];
    days: string[];
    channels: {
      browser: boolean;
      inApp: boolean;
      sound: boolean;
    };
    timezone: string;
    snoozedUntil?: Date | string | null;
    lastTriggeredDate?: string | null;
    lastTriggeredTimes?: Record<string, string>;
  };
  updateReminderSettings: (settings: any) => Promise<boolean>;
  activeAlarm: { title: string; message: string; timestamp?: string } | null;
  setActiveAlarm: (alarm: any) => void;
  snoozeActiveAlarm: (durationMinutes?: number) => Promise<void>;
  dismissActiveAlarm: () => void;
  playAlarmChime: () => void;
  triggerTestReminder: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const getInitialTab = (): ActiveNavTab => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab') as ActiveNavTab;
      if (tabParam) return tabParam;
      if (window.location.search.includes('tab=reset-password') || (window.location.search.includes('token=') && window.location.search.includes('reset'))) {
        return 'reset-password';
      }
      if (window.location.search.includes('token=')) return 'verify-email';
    }
    return 'home';
  };

  const getInitialCourse = (): string | null => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('course') || null;
    }
    return null;
  };

  const [activeNavTab, setActiveNavTabState] = useState<ActiveNavTab>(getInitialTab);
  const [activeCoursePlayerId, setActiveCoursePlayerIdState] = useState<string | null>(getInitialCourse);
  const [portalSubTab, setPortalSubTab] = useState<PortalSubTab>('overview');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentRole, setCurrentRole] = useState<UserRole>('LEARNER');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [registrations, setRegistrations] = useState<CourseRegistration[]>(INITIAL_REGISTRATIONS);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [gamification, setGamification] = useState<GamificationProfile>({
    points: 0,
    level: 1,
    currentStreak: 0,
    badges: [],
  });
  const [interviews] = useState<InterviewSchedule[]>(INITIAL_INTERVIEWS);
  const [exams] = useState<ScheduledExam[]>(INITIAL_EXAMS);
  const [projectSubmissions, setProjectSubmissions] = useState<ProjectSubmission[]>(INITIAL_PROJECT_SUBMISSIONS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [skills] = useState<SkillCompetency[]>(INITIAL_SKILLS);
  const [auditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [discussions, setDiscussions] = useState<CourseDiscussion[]>(INITIAL_DISCUSSIONS);
  const [authModalType, setAuthModalType] = useState<'login' | 'signup' | null>(null);

  // Learning Reminders & Study Alarm System
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [reminderSettings, setReminderSettings] = useState<{
    enabled: boolean;
    time: string;
    times: string[];
    days: string[];
    channels: {
      browser: boolean;
      inApp: boolean;
      sound: boolean;
    };
    timezone: string;
    snoozedUntil?: Date | string | null;
    lastTriggeredDate?: string | null;
    lastTriggeredTimes?: Record<string, string>;
  }>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('sheks_lms_reminders');
        if (saved) {
          const parsed = JSON.parse(saved);
          return {
            ...parsed,
            times: Array.isArray(parsed.times) ? parsed.times : (parsed.time ? [parsed.time] : []),
          };
        }
      } catch {}
    }
    return {
      enabled: false,
      time: '',
      times: [],
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      channels: {
        browser: true,
        inApp: true,
        sound: true,
      },
      timezone: 'Asia/Kolkata',
      snoozedUntil: null,
      lastTriggeredDate: null,
      lastTriggeredTimes: {},
    };
  });
  const [activeAlarm, setActiveAlarm] = useState<{ title: string; message: string; timestamp?: string } | null>(null);

  // Audio Chime via Web Audio API synth
  const playAlarmChime = () => {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const freqs = [587.33, 880, 1174.66]; // D5, A5, D6
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        gain.gain.setValueAtTime(0.25, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.38);
      });
    } catch (e) {
      console.warn('[Audio Chime Notice]', e);
    }
  };

  const triggerAlarm = (title: string, message: string) => {
    if (reminderSettings.channels?.sound) {
      playAlarmChime();
    }
    if (reminderSettings.channels?.browser && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        try {
          new Notification(title, {
            body: message,
            icon: '/assets/developer-shekanna.jpg',
          });
        } catch {}
      }
    }
    if (reminderSettings.channels?.inApp) {
      setActiveAlarm({
        title,
        message,
        timestamp: new Date().toISOString(),
      });
    }
  };

  const updateReminderSettings = async (newSettings: any): Promise<boolean> => {
    const updatedTimes = Array.isArray(newSettings.times)
      ? newSettings.times
      : (newSettings.time ? [newSettings.time] : reminderSettings.times);
    const updated = {
      ...reminderSettings,
      ...newSettings,
      times: updatedTimes,
      time: updatedTimes[0] || '',
    };
    setReminderSettings(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('sheks_lms_reminders', JSON.stringify(updated));
      } catch {}
    }
    try {
      const userEmail = currentUser?.email || 'shekannah2003@gmail.com';
      const token = localStorage.getItem('sheks_lms_token') || localStorage.getItem('sheks_auth_token');
      await fetch(`${API_BASE_URL}/api/v1/learner/reminders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ email: userEmail, settings: updated }),
      });
      return true;
    } catch {
      return true;
    }
  };

  const snoozeActiveAlarm = async (durationMinutes: number = 10) => {
    setActiveAlarm(null);
    const snoozedUntil = new Date(Date.now() + durationMinutes * 60 * 1000).toISOString();
    const updated = { ...reminderSettings, snoozedUntil };
    setReminderSettings(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('sheks_lms_reminders', JSON.stringify(updated));
      } catch {}
    }
    try {
      const userEmail = currentUser?.email || 'shekannah2003@gmail.com';
      const token = localStorage.getItem('sheks_lms_token') || localStorage.getItem('sheks_auth_token');
      await fetch(`${API_BASE_URL}/api/v1/learner/reminders/snooze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ email: userEmail, durationMinutes }),
      });
    } catch {}
  };

  const dismissActiveAlarm = () => {
    setActiveAlarm(null);
  };

  const triggerTestReminder = async () => {
    triggerAlarm(
      "⏰ SHEK'sLMS Learning Alarm (Test Alert)",
      "Daily study session reminder active! Keep your streak alive today."
    );
  };

  // Load learner's personal reminder schedule from MongoDB on login/refresh
  useEffect(() => {
    if (!currentUser?.email) return;
    const loadUserSettings = async () => {
      try {
        const token = localStorage.getItem('sheks_lms_token') || localStorage.getItem('sheks_auth_token');
        const res = await fetch(`${API_BASE_URL}/api/v1/learner/reminders?email=${encodeURIComponent(currentUser.email)}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const data = await res.json();
        if (data.success && data.data) {
          const times = Array.isArray(data.data.times) && data.data.times.length > 0
            ? data.data.times
            : (data.data.time ? [data.data.time] : []);
          const normalized = {
            ...data.data,
            times,
            time: times[0] || '',
          };
          setReminderSettings(normalized);
          try {
            localStorage.setItem('sheks_lms_reminders', JSON.stringify(normalized));
          } catch {}
        }
      } catch (e) {
        console.warn('[Reminders Load Notice]', e);
      }
    };
    loadUserSettings();
  }, [currentUser?.email]);

  // Background reminder scheduler
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkScheduler = () => {
      if (!reminderSettings.enabled) return;

      const now = new Date();
      const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const currentDay = dayNames[now.getDay()];

      // Check snooze
      if (reminderSettings.snoozedUntil) {
        const snoozeTime = new Date(reminderSettings.snoozedUntil);
        if (now >= snoozeTime) {
          triggerAlarm(
            '⏰ Snoozed Study Reminder',
            "Your 10-minute snooze has finished. It's time to learn and protect your streak!"
          );
          setReminderSettings((prev) => {
            const next = { ...prev, snoozedUntil: null };
            try { localStorage.setItem('sheks_lms_reminders', JSON.stringify(next)); } catch {}
            return next;
          });
          return;
        }
      }

      // Check scheduled daily alarm against all user-selected times
      const userTimes = Array.isArray(reminderSettings.times) && reminderSettings.times.length > 0
        ? reminderSettings.times
        : (reminderSettings.time ? [reminderSettings.time] : []);

      if (reminderSettings.days.includes(currentDay) && userTimes.includes(currentHHMM)) {
        const todayStr = now.toISOString().slice(0, 10);
        const lastTimes = reminderSettings.lastTriggeredTimes || {};
        if (lastTimes[currentHHMM] !== todayStr) {
          triggerAlarm(
            "⏰ Don't Forget to Learn. SHEK'sLMS Reminds You.",
            `Your scheduled ${currentHHMM} study session has arrived! Keep your learning streak alive today.`
          );
          setReminderSettings((prev) => {
            const next = {
              ...prev,
              lastTriggeredDate: todayStr,
              lastTriggeredTimes: { ...(prev.lastTriggeredTimes || {}), [currentHHMM]: todayStr },
            };
            try { localStorage.setItem('sheks_lms_reminders', JSON.stringify(next)); } catch {}
            return next;
          });
        }
      }
    };

    const timer = setInterval(checkScheduler, 15000);
    return () => clearInterval(timer);
  }, [reminderSettings]);

  // History-aware navigation state setters
  const setActiveNavTab = (tab: ActiveNavTab, options?: { replace?: boolean }) => {
    setActiveNavTabState(tab);
    setActiveCoursePlayerIdState(null);
    if (typeof window !== 'undefined') {
      const url = tab === 'home' ? window.location.pathname : `?tab=${tab}`;
      const state = { tab, courseId: null };
      if (options?.replace) {
        window.history.replaceState(state, '', url);
      } else {
        window.history.pushState(state, '', url);
      }
    }
  };

  const setActiveCoursePlayerId = (courseId: string | null, options?: { replace?: boolean }) => {
    setActiveCoursePlayerIdState(courseId);
    if (typeof window !== 'undefined') {
      const state = { tab: activeNavTab, courseId };
      const url = courseId
        ? `?tab=${activeNavTab}&course=${encodeURIComponent(courseId)}`
        : (activeNavTab === 'home' ? window.location.pathname : `?tab=${activeNavTab}`);
      if (options?.replace) {
        window.history.replaceState(state, '', url);
      } else {
        window.history.pushState(state, '', url);
      }
    }
  };

  // Asynchronously synchronize user enrollments with MongoDB
  const syncEnrollmentsFromBackend = async (email?: string, tokenOverride?: string | null) => {
    const targetEmail = (email || currentUser?.email || '').toLowerCase().trim();
    if (!targetEmail) return;

    try {
      const token = tokenOverride || (typeof localStorage !== 'undefined' ? (localStorage.getItem('sheks_lms_token') || localStorage.getItem('sheks_auth_token')) : null);
      const res = await fetch(`${API_BASE_URL}/api/student/dashboard?email=${encodeURIComponent(targetEmail)}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'x-user-email': targetEmail,
        },
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success && Array.isArray(json?.data?.enrollments) && json.data.enrollments.length > 0) {
        const mapped: Enrollment[] = json.data.enrollments.map((dbEnr: any) => {
          const matchedCourse = courses.find((c) => c.id === dbEnr.courseId) || dbEnr.course || {
            id: dbEnr.courseId,
            title: dbEnr.courseTitle || dbEnr.courseId,
            category: 'Engineering & Technology',
            level: 'Intermediate',
            durationMinutes: 120,
            price: '₹599 (Subsidized)',
            instructor: 'Shekanna H',
            description: dbEnr.courseTitle || 'Industrial training program',
            thumbnailUrl: '/assets/sheks-logo.jpg',
            modules: [],
          };
          return {
            id: dbEnr.id || `enr-${dbEnr.courseId}`,
            courseId: dbEnr.courseId,
            course: matchedCourse,
            progress: dbEnr.progress ?? 0,
            status: dbEnr.status || (dbEnr.progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS'),
            completedLessons: dbEnr.completedLessons || [],
            lastAccessedLessonId: dbEnr.completedLessons?.[0],
          };
        });

        setEnrollments((prev) => {
          const merged = [...mapped];
          prev.forEach((p) => {
            const idx = merged.findIndex((m) => m.courseId === p.courseId);
            if (idx >= 0 && (p.progress || 0) > (merged[idx].progress || 0)) {
              merged[idx] = p;
            } else if (idx < 0) {
              merged.push(p);
            }
          });
          try {
            localStorage.setItem(`sheks_lms_enrollments_${targetEmail}`, JSON.stringify(merged));
          } catch {}
          return merged;
        });
      }
    } catch (err) {
      console.warn('[Sync Enrollments Warning]', err);
    }
  };

  // Browser Back/Forward (popstate) & Session Persistence initialization
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Restore authenticated session from localStorage
    try {
      const savedUserStr = localStorage.getItem('sheks_lms_user');
      const token = localStorage.getItem('sheks_lms_token');
      if (savedUserStr) {
        const savedUser = JSON.parse(savedUserStr);
        if (savedUser && savedUser.email) {
          const userEmail = savedUser.email.toLowerCase().trim();
          setCurrentUser(savedUser);
          setCurrentRole(savedUser.role || 'LEARNER');
          setIsLoggedIn(true);

          // Restore cached enrollments immediately to prevent empty state flicker
          const cachedKey = `sheks_lms_enrollments_${userEmail}`;
          const cachedRaw = localStorage.getItem(cachedKey);
          if (cachedRaw) {
            try {
              const parsed = JSON.parse(cachedRaw);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setEnrollments(parsed);
              }
            } catch {}
          }

          // Asynchronously revalidate and refresh enrollments from MongoDB
          syncEnrollmentsFromBackend(userEmail, token);
        }
      }
    } catch (e) {
      console.warn('[Session Restore Warning]', e);
    }

    // 2. Establish baseline history boundary
    const initParams = new URLSearchParams(window.location.search);
    const hasResetToken = window.location.search.includes('token=') && (window.location.search.includes('reset') || initParams.get('tab') === 'reset-password');
    const initTab = (initParams.get('tab') as ActiveNavTab) || (hasResetToken ? 'reset-password' : window.location.search.includes('token=') ? 'verify-email' : 'home');
    const initCourse = initParams.get('course') || null;
    window.history.replaceState({ tab: initTab, courseId: initCourse }, '', window.location.href);

    // 3. Listen to popstate event for stepping backwards/forwards
    const handlePopState = (event: PopStateEvent) => {
      if (event.state && (event.state.tab || event.state.courseId !== undefined)) {
        if (event.state.tab) {
          setActiveNavTabState(event.state.tab);
        }
        setActiveCoursePlayerIdState(event.state.courseId || null);
      } else {
        const params = new URLSearchParams(window.location.search);
        const tabParam = (params.get('tab') as ActiveNavTab) || 'home';
        const courseParam = params.get('course') || null;
        setActiveNavTabState(tabParam);
        setActiveCoursePlayerIdState(courseParam);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Synchronize enrollments whenever currentUser changes or user logs in
  useEffect(() => {
    if (!isLoggedIn || !currentUser?.email) return;
    const userEmail = currentUser.email.toLowerCase().trim();
    if (enrollments.length === 0) {
      const cachedKey = `sheks_lms_enrollments_${userEmail}`;
      const cachedRaw = localStorage.getItem(cachedKey);
      if (cachedRaw) {
        try {
          const parsed = JSON.parse(cachedRaw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setEnrollments(parsed);
          }
        } catch {}
      }
    }
    syncEnrollmentsFromBackend(userEmail);
  }, [currentUser?.email, isLoggedIn]);

  const navigateToLearnerPortal = (tab: PortalSubTab = 'overview') => {
    if (!isLoggedIn) {
      setActiveNavTab('login');
      return;
    }
    setPortalSubTab(tab);
    setActiveCoursePlayerId(null);
    setActiveNavTab('portal');
  };

  const switchRole = async (role: UserRole) => {
    setCurrentRole(role);
    const demoUser = DEMO_USERS[role] || null;
    if (!currentUser || currentUser.role !== role) {
      if (!currentUser) setCurrentUser(demoUser);
    }
    setIsLoggedIn(true);
    setActiveCoursePlayerId(null);
    setActiveNavTab('portal');

    if (role === 'LEARNER') {
      const email = (currentUser?.email || demoUser?.email || 'shekannah2003@gmail.com').toLowerCase().trim();
      await syncEnrollmentsFromBackend(email);
    }
  };

  const loginAs = (role: UserRole) => {
    switchRole(role);
    setAuthModalType(null);
  };

  const registerUser = async (formData: any): Promise<{ success: boolean; message?: string; data?: any; error?: any }> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000);

      const res = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await res.json();
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || { message: data.message || 'Registration failed' },
        };
      }
      return {
        success: true,
        message: data.message,
        data: data.data,
      };
    } catch (err: any) {
      return {
        success: false,
        error: {
          message:
            err?.name === 'AbortError'
              ? 'Registration request timed out. Please verify your connection or sign in.'
              : err?.message || 'Server connection error during registration.',
        },
      };
    }
  };

  const verifyOtp = async (email: string, otp: string): Promise<{ success: boolean; message?: string; data?: any; error?: any }> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || { message: data.message || 'OTP verification failed' } };
      }

      // If token and user returned, immediately establish authenticated session
      if (data.data?.token) {
        localStorage.setItem('sheks_lms_token', data.data.token);
      }
      if (data.data?.user) {
        const verifiedEmail = data.data.user.email.toLowerCase().trim();
        localStorage.setItem('sheks_lms_user', JSON.stringify(data.data.user));
        setCurrentUser(data.data.user);
        setCurrentRole(data.data.user.role || 'LEARNER');
        setIsLoggedIn(true);
        setActiveCoursePlayerId(null);

        // Process enrollments returned directly from verify-otp
        if (Array.isArray(data.data?.enrollments) && data.data.enrollments.length > 0) {
          const mapped: Enrollment[] = data.data.enrollments.map((dbEnr: any) => {
            const matchedCourse = courses.find((c) => c.id === dbEnr.courseId) || dbEnr.course || {
              id: dbEnr.courseId,
              title: dbEnr.courseTitle || dbEnr.courseId,
              category: 'Engineering & Technology',
              level: 'Intermediate',
              durationMinutes: 120,
              price: '₹599 (Subsidized)',
              instructor: 'Shekanna H',
              description: dbEnr.courseTitle || 'Industrial training program',
              thumbnailUrl: '/assets/sheks-logo.jpg',
              modules: [],
            };
            return {
              id: dbEnr.id || `enr-${dbEnr.courseId}`,
              courseId: dbEnr.courseId,
              course: matchedCourse,
              progress: dbEnr.progress ?? 0,
              status: dbEnr.status || (dbEnr.progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS'),
              completedLessons: dbEnr.completedLessons || [],
              lastAccessedLessonId: dbEnr.completedLessons?.[0],
            };
          });
          setEnrollments(mapped);
          try {
            localStorage.setItem(`sheks_lms_enrollments_${verifiedEmail}`, JSON.stringify(mapped));
          } catch {}
        } else {
          // Check local cache
          const cachedKey = `sheks_lms_enrollments_${verifiedEmail}`;
          const cachedRaw = localStorage.getItem(cachedKey);
          if (cachedRaw) {
            try {
              const parsed = JSON.parse(cachedRaw);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setEnrollments(parsed);
              }
            } catch {}
          }
        }

        // Always sync with latest MongoDB student telemetry
        syncEnrollmentsFromBackend(verifiedEmail, data.data?.token);
      }

      return { success: true, message: data.message, data: data.data };
    } catch (err: any) {
      return { success: false, error: { message: err?.message || 'OTP verification network error.' } };
    }
  };

  const resendOtp = async (email: string, isLogin = false): Promise<{ success: boolean; message?: string; data?: any; error?: any }> => {
    try {
      const endpoint = isLogin ? `${API_BASE_URL}/api/v1/auth/login-otp` : `${API_BASE_URL}/api/v1/auth/resend-otp`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), isLogin }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || { message: data.message || 'Failed to dispatch OTP' } };
      }
      return { success: true, message: data.message, data: data.data };
    } catch (err: any) {
      return { success: false, error: { message: err?.message || 'Failed to connect for OTP dispatch.' } };
    }
  };

  const sendLoginOtp = async (email: string) => resendOtp(email, true);

  const verifyEmail = async (token: string): Promise<{ success: boolean; message?: string; data?: any; error?: any }> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || { message: data.message || 'Verification failed' } };
      }

      if (data.data?.token) {
        localStorage.setItem('sheks_lms_token', data.data.token);
      }
      if (data.data?.user) {
        const verifiedEmail = data.data.user.email.toLowerCase().trim();
        localStorage.setItem('sheks_lms_user', JSON.stringify(data.data.user));
        setCurrentUser(data.data.user);
        setCurrentRole(data.data.user.role || 'LEARNER');
        setIsLoggedIn(true);
        setActiveCoursePlayerId(null);

        if (Array.isArray(data.data?.enrollments) && data.data.enrollments.length > 0) {
          const mapped: Enrollment[] = data.data.enrollments.map((dbEnr: any) => {
            const matchedCourse = courses.find((c) => c.id === dbEnr.courseId) || dbEnr.course || {
              id: dbEnr.courseId,
              title: dbEnr.courseTitle || dbEnr.courseId,
              category: 'Engineering & Technology',
              level: 'Intermediate',
              durationMinutes: 120,
              price: '₹599 (Subsidized)',
              instructor: 'Shekanna H',
              description: dbEnr.courseTitle || 'Industrial training program',
              thumbnailUrl: '/assets/sheks-logo.jpg',
              modules: [],
            };
            return {
              id: dbEnr.id || `enr-${dbEnr.courseId}`,
              courseId: dbEnr.courseId,
              course: matchedCourse,
              progress: dbEnr.progress ?? 0,
              status: dbEnr.status || (dbEnr.progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS'),
              completedLessons: dbEnr.completedLessons || [],
              lastAccessedLessonId: dbEnr.completedLessons?.[0],
            };
          });
          setEnrollments(mapped);
          try {
            localStorage.setItem(`sheks_lms_enrollments_${verifiedEmail}`, JSON.stringify(mapped));
          } catch {}
        }
        syncEnrollmentsFromBackend(verifiedEmail, data.data?.token);
      }
      return { success: true, message: data.message, data: data.data };
    } catch (err: any) {
      return { success: false, error: { message: err?.message || 'Verification connection error.' } };
    }
  };

  const resendVerification = async (email: string): Promise<{ success: boolean; message?: string; data?: any; error?: any }> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || { message: data.message || 'Resend failed' } };
      }
      return { success: true, message: data.message, data: data.data };
    } catch (err: any) {
      return { success: false, error: { message: err?.message || 'Resend connection error.' } };
    }
  };

  const loginWithEmail = async (email: string, password?: string): Promise<{ success: boolean; message?: string; error?: any }> => {
    const trimmed = email.trim().toLowerCase();
    const pwd = password !== undefined ? password : '';

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          password: pwd,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || { message: data.message || 'Login failed. Please verify credentials.' },
        };
      }

      const { user, token, enrollments: dbEnrollments } = data.data;

      if (token) {
        localStorage.setItem('sheks_lms_token', token);
      }
      localStorage.setItem('sheks_lms_user', JSON.stringify(user));

      setCurrentUser(user);
      setCurrentRole(user.role);
      setIsLoggedIn(true);

      // Set real enrollments returned from MongoDB reconciled with client cache
      const cachedKey = `sheks_lms_enrollments_${trimmed}`;
      let cachedEnrollments: Enrollment[] = [];
      try {
        const raw = localStorage.getItem(cachedKey);
        if (raw) cachedEnrollments = JSON.parse(raw);
      } catch {}

      let finalEnrollments: Enrollment[] = [];

      if (Array.isArray(dbEnrollments) && dbEnrollments.length > 0) {
        finalEnrollments = dbEnrollments.map((dbEnr: any) => {
          const matchedCourse = courses.find((c) => c.id === dbEnr.courseId) || {
            id: dbEnr.courseId,
            title: dbEnr.courseTitle || dbEnr.courseId,
            category: 'Engineering & Technology',
            level: 'Intermediate',
            durationMinutes: 45,
            price: '₹599 (Subsidized)',
            instructor: 'Shekanna H',
            description: dbEnr.courseTitle || 'Industrial training program',
            thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
            modules: [],
          } as any;
          return {
            id: dbEnr.id || `enr-${Date.now()}`,
            courseId: dbEnr.courseId,
            course: matchedCourse,
            progress: dbEnr.progress || 0,
            status: dbEnr.status || (dbEnr.progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS'),
            completedLessons: dbEnr.completedLessons || [],
            lastAccessedLessonId: dbEnr.completedLessons?.[0],
          };
        });
      }

      // Merge any client-cached courses or higher progress so no progress is ever lost
      cachedEnrollments.forEach((cached) => {
        const idx = finalEnrollments.findIndex((e) => e.courseId === cached.courseId);
        if (idx >= 0) {
          const dbEnr = finalEnrollments[idx];
          if ((cached.progress || 0) > (dbEnr.progress || 0)) {
            finalEnrollments[idx] = cached;
          } else {
            const unionLessons = Array.from(new Set([...(dbEnr.completedLessons || []), ...(cached.completedLessons || [])]));
            const total = dbEnr.course?.modules?.flatMap((m: any) => m.lessons)?.length || 2;
            const progress = Math.min(100, Math.round((unionLessons.length / total) * 100));
            finalEnrollments[idx] = {
              ...dbEnr,
              completedLessons: unionLessons,
              progress,
              status: progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS',
            };
          }
        } else {
          finalEnrollments.push(cached);
        }
      });

      setEnrollments(finalEnrollments);
      try {
        localStorage.setItem(cachedKey, JSON.stringify(finalEnrollments));
      } catch {}

      // Fetch student performance for navbar gamification
      try {
        const perfRes = await fetch(`${API_BASE_URL}/api/student/performance?email=${encodeURIComponent(trimmed)}`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            'x-user-email': trimmed,
          },
        });
        const perfData = await perfRes.json();
        if (perfData?.success && perfData?.data) {
          setGamification({
            points: perfData.data.points ?? 0,
            level: perfData.data.level ?? 1,
            currentStreak: perfData.data.learningStreak ?? 0,
            badges: perfData.data.badges ?? [],
          });
        } else {
          setGamification({ points: 0, level: 1, currentStreak: 0, badges: [] });
        }
      } catch {
        setGamification({ points: 0, level: 1, currentStreak: 0, badges: [] });
      }

      setActiveCoursePlayerId(null);
      setActiveNavTab('portal');
      setPortalSubTab('overview');
      setAuthModalType(null);
      return { success: true };
    } catch (err: any) {
      console.error('[Login Network Error]', err);
      return {
        success: false,
        error: {
          code: 'CONNECTION_ERROR',
          message: err?.message || 'Server connection failed. Ensure backend API is active on port 5001.',
        },
      };
    }
  };

  const requestPasswordReset = async (email: string): Promise<{ success: boolean; message?: string; error?: any; delivered?: boolean }> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || { message: data.message || 'Failed to request password reset' } };
      }
      return { success: true, message: data.message, delivered: data.delivered };
    } catch (err: any) {
      return { success: false, error: { message: err?.message || 'Network error requesting password reset.' } };
    }
  };

  const resetPassword = async (token: string, newPassword: string): Promise<{ success: boolean; message?: string; error?: any }> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token.trim(), password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || { message: data.message || 'Failed to reset password' } };
      }
      return { success: true, message: data.message };
    } catch (err: any) {
      return { success: false, error: { message: err?.message || 'Network error resetting password.' } };
    }
  };

  const submitContactInquiry = async (formData: any): Promise<{ success: boolean; message?: string; error?: any; data?: any }> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/contact/inquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || { message: data.message || 'Inquiry submission failed' } };
      }
      return { success: true, message: data.message, data: data.data };
    } catch (err: any) {
      return { success: false, error: { message: err?.message || 'Network error submitting contact inquiry.' } };
    }
  };

  const loginAsCustomUser = (params: {
    name: string;
    email: string;
    role: UserRole;
    organizationName?: string;
    department?: string;
    phone?: string;
  }) => {
    const parts = params.name.trim().split(' ');
    const firstName = parts[0] || 'User';
    const lastName = parts.slice(1).join(' ') || (params.role === 'LEARNER' ? 'Learner' : params.role === 'TRAINER' ? 'Instructor' : 'Admin');

    let defaultAvatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80';
    if (params.role === 'TRAINER') {
      defaultAvatar = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80';
    } else if (params.role === 'ORG_ADMIN') {
      defaultAvatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80';
    }

    const customUser: User = {
      id: `user-${Date.now()}`,
      email: params.email.trim(),
      firstName,
      lastName,
      phone: params.phone || '7022615394',
      role: params.role,
      avatarUrl: defaultAvatar,
      organizationName: params.organizationName || (params.role === 'ORG_ADMIN' ? 'Enterprise Technology Corp' : "SHEK's Learning Network"),
      department: params.department || (params.role === 'LEARNER' ? 'Engineering & Technology' : params.role === 'TRAINER' ? 'L&D Faculty' : 'Executive Management'),
      branch: 'Bengaluru Campus',
    };

    setCurrentUser(customUser);
    setCurrentRole(params.role);
    setIsLoggedIn(true);
    setActiveCoursePlayerId(null);
    setActiveNavTab('portal');
    setAuthModalType(null);
  };

  const logout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setEnrollments([]);
    setGamification({ points: 0, level: 1, currentStreak: 0, badges: [] });
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('sheks_lms_token');
      localStorage.removeItem('sheks_lms_user');
    }
    setActiveNavTab('home');
    setActiveCoursePlayerId(null);
  };

  const addRegistration = async (reg: Omit<CourseRegistration, 'id' | 'registeredAt' | 'status'>): Promise<CourseRegistration> => {
    const newReg: CourseRegistration = {
      ...reg,
      id: `REG-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      registeredAt: 'Just now',
      status: 'CONFIRMED',
    };

    // Attempt to register in backend API
    try {
      await fetch(`${API_BASE_URL}/api/v1/courses/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReg),
      });
    } catch (err) {
      // Fallback silently if offline/sandboxed
    }

    setRegistrations((prev) => [newReg, ...prev]);
    return newReg;
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const addDiscussion = (discussion: Omit<CourseDiscussion, 'id' | 'timestamp' | 'upvotes' | 'repliesCount'>) => {
    const newDisc: CourseDiscussion = {
      ...discussion,
      id: `disc-${Date.now()}`,
      timestamp: 'Just now',
      upvotes: 1,
      repliesCount: 0,
    };
    setDiscussions((prev) => [newDisc, ...prev]);
  };

  const upvoteDiscussion = (id: string) => {
    setDiscussions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, upvotes: d.upvotes + 1 } : d))
    );
  };

  const enrollInCourse = async (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;

    if (enrollments.some((e) => e.courseId === courseId)) {
      setActiveCoursePlayerId(courseId);
      setActiveNavTab('portal');
      return;
    }

    const newEnrollment: Enrollment = {
      id: `enr-${Date.now()}`,
      courseId,
      course,
      progress: 0,
      status: 'ENROLLED',
      completedLessons: [],
      lastAccessedLessonId: course.modules[0]?.lessons[0]?.id,
    };

    setEnrollments((prev) => [newEnrollment, ...prev]);
    setActiveCoursePlayerId(courseId);
    setActiveNavTab('portal');

    // Persist into MongoDB backend
    const userEmail = currentUser?.email || 'shekannah2003@gmail.com';
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('sheks_lms_token') : null;
    try {
      await fetch(`${API_BASE_URL}/api/student/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'x-user-email': userEmail,
        },
        body: JSON.stringify({
          courseId,
          courseTitle: course.title,
          email: userEmail,
        }),
      });
    } catch (err) {
      console.warn('[Enrollment API Sync Notice]', err);
    }
  };

  const updateLessonProgress = (courseId: string, lessonId: string, isCompleted: boolean) => {
    const courseObj = courses.find((c) => c.id === courseId);
    const totalLessons = courseObj ? courseObj.modules.flatMap((m) => m.lessons).length : 2;
    const userEmail = (currentUser?.email || 'shekannah2003@gmail.com').toLowerCase().trim();

    setEnrollments((prev) => {
      const existingIdx = prev.findIndex((enr) => enr.courseId === courseId);
      let updatedList: Enrollment[];

      if (existingIdx >= 0) {
        updatedList = prev.map((enr, idx) => {
          if (idx !== existingIdx) return enr;

          const completedSet = new Set(enr.completedLessons);
          if (isCompleted) {
            completedSet.add(lessonId);
          } else {
            completedSet.delete(lessonId);
          }

          const denom = totalLessons > 0 ? totalLessons : Math.max(completedSet.size, 1);
          const progressPercent = Math.min(100, Math.round((completedSet.size / denom) * 100));

          return {
            ...enr,
            completedLessons: Array.from(completedSet),
            progress: progressPercent,
            status: progressPercent >= 100 ? 'COMPLETED' : 'IN_PROGRESS',
            lastAccessedLessonId: lessonId,
          };
        });
      } else {
        // Auto-enroll if student marks progress in an unenrolled course
        const initialCompleted = isCompleted ? [lessonId] : [];
        const denom = totalLessons > 0 ? totalLessons : Math.max(initialCompleted.length, 1);
        const progressPercent = Math.min(100, Math.round((initialCompleted.length / denom) * 100));

        const newEnr: Enrollment = {
          id: `enr-${Date.now()}`,
          courseId,
          course: courseObj || ({
            id: courseId,
            title: courseId,
            category: 'Engineering & Technology',
            level: 'Intermediate',
            durationMinutes: 120,
            price: '₹599 (Subsidized)',
            instructor: 'Shekanna H',
            description: 'Course training program',
            thumbnailUrl: '/assets/sheks-logo.jpg',
            modules: [],
          } as any),
          progress: progressPercent,
          status: progressPercent >= 100 ? 'COMPLETED' : 'IN_PROGRESS',
          completedLessons: initialCompleted,
          lastAccessedLessonId: lessonId,
        };
        updatedList = [newEnr, ...prev];
      }

      try {
        localStorage.setItem(`sheks_lms_enrollments_${userEmail}`, JSON.stringify(updatedList));
      } catch {}

      return updatedList;
    });

    // Award gamification points on completion
    if (isCompleted) {
      setGamification((prev) => ({
        ...prev,
        points: prev.points + 50,
      }));
    }

    // Persist lesson completion progress into backend MongoDB
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('sheks_lms_token') : null;
    fetch(`${API_BASE_URL}/api/v1/auth/save-progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        email: userEmail,
        courseId,
        lessonId,
        isCompleted,
        totalCourseLessons: totalLessons,
        courseTitle: courseObj?.title || courseId,
      }),
    }).catch((err) => {
      console.warn('[MongoDB Progress Sync Notice]', err);
    });
  };

  const addCourse = (course: Course) => {
    setCourses((prev) => [course, ...prev]);
  };

  const submitProject = (submission: Omit<ProjectSubmission, 'id' | 'submittedDate' | 'status'>) => {
    const newSub: ProjectSubmission = {
      ...submission,
      id: `sub-${Date.now()}`,
      submittedDate: 'Just now',
      status: 'UNDER_REVIEW',
      mentorFeedback: 'Submitted successfully! Mentor review will be posted within 24 hours.',
    };
    setProjectSubmissions((prev) => [newSub, ...prev]);
  };

  return (
    <AppContext.Provider
      value={{
        activeNavTab,
        setActiveNavTab,
        portalSubTab,
        setPortalSubTab,
        navigateToLearnerPortal,
        isLoggedIn,
        currentUser,
        currentRole,
        switchRole,
        loginAs,
        loginWithEmail,
        registerUser,
        verifyOtp,
        resendOtp,
        sendLoginOtp,
        verifyEmail,
        resendVerification,
        requestPasswordReset,
        resetPassword,
        submitContactInquiry,
        loginAsCustomUser,
        logout,
        courses,
        registrations,
        addRegistration,
        enrollments,
        setEnrollments,
        syncUserEnrollments: syncEnrollmentsFromBackend,
        gamification,
        interviews,
        exams,
        projectSubmissions,
        notifications,
        markNotificationAsRead,
        clearAllNotifications,
        skills,
        auditLogs,
        discussions,
        addDiscussion,
        upvoteDiscussion,
        enrollInCourse,
        updateLessonProgress,
        activeCoursePlayerId,
        setActiveCoursePlayerId,
        addCourse,
        submitProject,
        authModalType,
        setAuthModalType,
        reminderModalOpen,
        setReminderModalOpen,
        reminderSettings,
        updateReminderSettings,
        activeAlarm,
        setActiveAlarm,
        snoozeActiveAlarm,
        dismissActiveAlarm,
        playAlarmChime,
        triggerTestReminder,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
