import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { API_BASE_URL, api } from '../../services/api';
import type { Certificate, ScheduledExam, InterviewSchedule, Enrollment } from '../../types';
import { CertificateModal } from '../../components/CertificateModal';
import { ExamPortalModal } from '../../components/ExamPortalModal';
import { MockInterviewModal } from '../../components/MockInterviewModal';
import { StreakBadgesModal } from '../../components/StreakBadgesModal';
import { STREAK_BADGES, getBadgeForStreak } from '../../data/streakBadgesData';
import { QUIZ_BANK } from '../../data/quizBank';
import {
  BookOpen,
  Flame,
  Clock,
  Play,
  Search,
  Calendar,
  Video,
  Award,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Plus,
  X,
  ArrowRight,
  Send,
  Layers,
  Sparkles,
  ShieldAlert,
  RotateCcw,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Check,
  CheckCheck,
  Users,
  MessageSquare,
  Radio,
  Download,
  RefreshCw,
  Bell,
  Volume2,
} from 'lucide-react';

export const LearnerDashboard: React.FC = () => {
  const {
    portalSubTab,
    setPortalSubTab,
    currentUser,
    enrollments,
    setEnrollments,
    syncUserEnrollments,
    courses,
    projectSubmissions,
    enrollInCourse,
    setActiveCoursePlayerId,
    submitProject,
    updateLessonProgress,
    setReminderModalOpen,
    reminderSettings,
    playAlarmChime,
  } = useApp();

  const activeTab = portalSubTab;
  const setActiveTab = setPortalSubTab;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [expandedCourseSyllabus, setExpandedCourseSyllabus] = useState<Record<string, boolean>>({});

  // Interactive Quiz State
  const [selectedQuizCourseId, setSelectedQuizCourseId] = useState<string>('course-os-core');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  const activeSubjectQuiz = QUIZ_BANK[selectedQuizCourseId] || Object.values(QUIZ_BANK)[0];

  // Certificate Modal State
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  // Exam & Interview Modal States
  const [activeExamForModal, setActiveExamForModal] = useState<ScheduledExam | null>(null);
  const [activeInterviewForModal, setActiveInterviewForModal] = useState<InterviewSchedule | null>(null);

  // Streak Badges & Daily Puzzles Modal State
  const [streakModalOpen, setStreakModalOpen] = useState<boolean>(false);
  const [streakDays, setStreakDays] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sheks_lms_streak_days');
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 0) return parsed;
      }
    }
    return 2; // Default 2 days ("Consistor" milestone badge)
  });

  const currentStreakBadge = getBadgeForStreak(streakDays);

  // Live Webinar Classroom State
  const [activeWebinarModal, setActiveWebinarModal] = useState<any | null>(null);
  const [webinarChatMessages, setWebinarChatMessages] = useState<
    Array<{ sender: string; text: string; time: string; isInstructor?: boolean }>
  >([
    {
      sender: 'Shekanna H (Principal)',
      text: 'Welcome everyone! Today we examine Operating Systems Virtual Memory Paging and Concurrency synchronization.',
      time: '7:28 PM',
      isInstructor: true,
    },
    {
      sender: 'Husenappa H',
      text: 'Good evening sir! Excited for this hands-on kernel and page replacement session.',
      time: '7:29 PM',
    },
    {
      sender: 'Rajesh Sharma',
      text: 'All sound and 4K screen sharing telemetry verified.',
      time: '7:29 PM',
      isInstructor: true,
    },
  ]);
  const [newChatInput, setNewChatInput] = useState<string>('');

  const handleSendWebinarChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatInput.trim()) return;
    const userName = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Husenappa H';
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setWebinarChatMessages((prev) => [
      ...prev,
      { sender: userName, text: newChatInput.trim(), time: nowStr },
    ]);
    const userQuestion = newChatInput.trim();
    setNewChatInput('');

    // Simulated instant instructor response
    setTimeout(() => {
      setWebinarChatMessages((prev) => [
        ...prev,
        {
          sender: 'Shekanna H (Principal)',
          text: `Great question regarding "${userQuestion}"! We will address this in the kernel call demonstration right now.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isInstructor: true,
        },
      ]);
    }, 1800);
  };

  // New Project Submission Modal State
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    projectTitle: '',
    courseTitle: courses[0]?.title || 'Enterprise Cybersecurity Essentials 2026',
    githubUrl: '',
    liveDemoUrl: '',
  });

  // Live Student Telemetry from MongoDB Backend
  const [liveData, setLiveData] = useState<any | null>(null);
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const fetchLiveData = async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    else setIsLoadingLive(true);
    try {
      const email = currentUser?.email || 'shekannah2003@gmail.com';
      const token = typeof localStorage !== 'undefined' ? localStorage.getItem('sheks_lms_token') : null;
      const res = await fetch(`${API_BASE_URL}/api/student/dashboard?email=${encodeURIComponent(email)}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'x-user-email': email,
        },
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setLiveData(json.data);
          if (json.data.certificates && Array.isArray(json.data.certificates)) {
            setAllCertificates(json.data.certificates);
          }
          if (Array.isArray(json.data.enrollments) && json.data.enrollments.length > 0) {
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
                localStorage.setItem(`sheks_lms_enrollments_${email.toLowerCase().trim()}`, JSON.stringify(merged));
              } catch {}
              return merged;
            });
          }
        }
      }
    } catch (err: any) {
      console.warn('[Learner Dashboard] Live student fetch fallback:', err);
    } finally {
      setIsLoadingLive(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLiveData();
  }, [currentUser?.email]);

  const [allCertificates, setAllCertificates] = useState<Certificate[]>([]);

  const handleExamPassed = (newCert: Certificate) => {
    setAllCertificates((prev) => [newCert, ...prev]);
  };

  // Scenario Simulator State (2026 AI Feature)
  const [activeScenarioId, setActiveScenarioId] = useState<string>('scen-1');
  const [selectedDecisionId, setSelectedDecisionId] = useState<string | null>(null);
  const [simulationSubmitted, setSimulationSubmitted] = useState<boolean>(false);

  const simulationScenarios = [
    {
      id: 'scen-1',
      title: 'Active Whaling Attack: Unauthorized Vendor Wire Request',
      category: 'Cybersecurity Incident Response',
      context:
        'You receive an urgent message on WhatsApp at 7:45 PM from an unverified mobile number claiming to be your CEO. The message contains realistic corporate logos and states: "We need an emergency $450,000 escrow transfer to our Swiss supplier before market close today or we lose the acquisition deal. Wire details are attached. Do not mention this to anyone yet as it is an NDA-bound operation."',
      question: 'What is your immediate compliance and operational course of action?',
      options: [
        {
          id: 'opt-a',
          label: 'Option A: Comply Immediately',
          text: 'Initiate the wire transfer immediately through the bank portal to ensure the enterprise acquisition deal is not lost.',
          isOptimal: false,
          score: 0,
          analysis:
            'Critical Security Failure: This is a textbook whaling / Business Email Compromise (BEC) attack vector. Wire transfers must never be initiated based solely on chat or email messages without dual-custody authorization.',
        },
        {
          id: 'opt-b',
          label: 'Option B: Reply to WhatsApp for Verification',
          text: 'Reply on WhatsApp asking the sender to confirm their identity or send a selfie holding their employee ID card.',
          isOptimal: false,
          score: 25,
          analysis:
            'High Vulnerability: The adversary controls the WhatsApp communication channel. Engaging with the attacker gives them opportunities to provide forged identity documents or voice clones.',
        },
        {
          id: 'opt-c',
          label: 'Option C: Initiate Out-of-Band Dual-Custody Verification SOP',
          text: 'Refuse to process the request over chat. Contact the CFO and Security Operations Center (SOC) via verified internal VoIP/office lines, and initiate dual-custody wire protocols.',
          isOptimal: true,
          score: 100,
          analysis:
            'Optimal Protocol (100% Score): Out-of-band verification via cryptographically secured internal channels completely neutralizes BEC attacks. SOC logging allows domain isolation.',
        },
      ],
    },
    {
      id: 'scen-2',
      title: 'Architecture Trade-off: High-Concurrency Cache Stampede Mitigation',
      category: 'Full-Stack Distributed Systems',
      context:
        'Your production LMS experiences 50,000 simultaneous learner logins at 10:00 AM for a mandatory compliance certification. The primary Redis cache key for course metadata expires at 10:01 AM, triggering 50,000 simultaneous database queries, causing connection pool exhaustion and 504 gateway timeouts.',
      question: 'Which architectural mitigation pattern best eliminates this failure mode?',
      options: [
        {
          id: 'opt-2a',
          label: 'Option A: Double the Database Instance Size',
          text: 'Vertically scale PostgreSQL from 8 vCPU to 64 vCPU to absorb the 50,000 concurrent queries during key expiration.',
          isOptimal: false,
          score: 30,
          analysis:
            'Suboptimal & Costly: Vertical scaling increases cloud operational expenditure significantly without solving the root cause of the thundering herd problem during peak spikes.',
        },
        {
          id: 'opt-2b',
          label: 'Option B: Mutex Lock with Stale-While-Revalidate & Early Expiration',
          text: 'Implement a distributed mutex lock (Redlock) so only the first request queries the DB while others receive stale cached data, supplemented by probabilistic early expiration (XFetch).',
          isOptimal: true,
          score: 100,
          analysis:
            'Optimal Architecture (100% Score): The mutex lock guarantees exactly one DB query on cache miss, while Stale-While-Revalidate ensures zero latency spikes for learners.',
        },
        {
          id: 'opt-2c',
          label: 'Option C: Disable Cache Expiration Entirely',
          text: 'Set cache TTL to infinite (no expiration) so the key never expires.',
          isOptimal: false,
          score: 15,
          analysis:
            'Dangerous Anti-Pattern: Storing course data infinitely leads to stale course revisions, memory leakage, and inability to invalidate updated assessment question pools.',
        },
      ],
    },
  ];

  const currentScenario = simulationScenarios.find((s) => s.id === activeScenarioId) || simulationScenarios[0];
  const chosenOption = currentScenario.options.find((o) => o.id === selectedDecisionId);

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.projectTitle || !newProject.githubUrl) return;
    submitProject({
      projectTitle: newProject.projectTitle,
      courseTitle: newProject.courseTitle,
      githubUrl: newProject.githubUrl,
      liveDemoUrl: newProject.liveDemoUrl || undefined,
    });
    setSubmitModalOpen(false);
    setNewProject({
      projectTitle: '',
      courseTitle: courses[0]?.title || 'Enterprise Cybersecurity Essentials 2026',
      githubUrl: '',
      liveDemoUrl: '',
    });
    setActiveTab('projects');
  };

  const filteredCourses = courses.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || c.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // ─── Razorpay Payment Handler ──────────────────────────────────────────────
  function parsePriceValue(raw: string | undefined): number {
    if (!raw) return 0;
    const stripped = String(raw).replace(/[^\d.]/g, '').trim();
    if (!stripped) return 0;
    return parseFloat(stripped) || 0;
  }

  function loadRazorpayScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if ((window as any).Razorpay) { resolve(); return; }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Razorpay checkout script'));
      document.body.appendChild(script);
    });
  }

  async function handleEnrollClick(courseId: string, courseTitle: string, coursePrice?: string) {
    const isFree = parsePriceValue(coursePrice) <= 0;

    if (isFree) {
      await enrollInCourse(courseId);
      return;
    }

    try {
      const orderRes = await api.payments.createOrder(courseId);
      const orderData = orderRes.data as any;

      if (orderData?.isFree || orderData?.alreadyPaid) {
        await enrollInCourse(courseId);
        return;
      }

      await loadRazorpayScript();

      const { orderId, amount, currency, keyId } = orderData;

      const rzp = new (window as any).Razorpay({
        key: keyId,
        amount,
        currency,
        order_id: orderId,
        name: "SHEK's LMS",
        description: courseTitle,
        prefill: { email: currentUser?.email || '' },
        theme: { color: '#2563EB' },
        handler: async function (response: any) {
          try {
            const verifyRes = await api.payments.verify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              courseId,
            });
            if ((verifyRes.data as any)?.success) {
              await enrollInCourse(courseId);
              alert(`Payment successful! You are now enrolled in "${courseTitle}".`);
            } else {
              alert('Payment verification failed. Please contact support.');
            }
          } catch (verifyErr: any) {
            console.error('[Razorpay] Verify error:', verifyErr);
            alert('Payment verification error. Please contact support with your payment ID: ' + response.razorpay_payment_id);
          }
        },
        modal: {
          ondismiss: () => {
            console.log('[Razorpay] Payment modal closed by user');
          },
        },
      });
      rzp.open();
    } catch (err: any) {
      console.error('[Razorpay] Create order error:', err);
      const errMsg = (err as any)?.response?.data?.error?.message || err?.message || 'Failed to initiate payment';
      if (errMsg.includes('not configured') || errMsg.includes('PAYMENT_NOT_CONFIGURED')) {
        alert("Payment gateway is not yet configured. Please contact SHEK's LMS to enroll manually.");
      } else {
        alert('Could not initiate payment: ' + errMsg);
      }
    }
  }
  // ──────────────────────────────────────────────────────────────────────────

  const displayEnrollments: Enrollment[] = useMemo(() => {
    if (enrollments && enrollments.length > 0) {
      return enrollments;
    }
    if (liveData?.enrollments && Array.isArray(liveData.enrollments) && liveData.enrollments.length > 0) {
      return liveData.enrollments.map((dbEnr: any) => {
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
    }
    return [];
  }, [enrollments, liveData?.enrollments, courses]);

  const categories = ['ALL', ...Array.from(new Set(courses.map((c) => c.category)))];

  const enrolledCourseIds = new Set(displayEnrollments.map((e) => e.courseId));
  const availableCourses = courses.filter((c) => !enrolledCourseIds.has(c.id));
  const recommendedCourses = courses.filter((c) => !enrolledCourseIds.has(c.id)).slice(0, 3);

  const primaryEnrollment = displayEnrollments[0];

  const effectiveStudent = liveData?.student || currentUser;
  const studentDisplayName = effectiveStudent
    ? `${effectiveStudent.firstName} ${effectiveStudent.lastName}`
    : 'Husenappa H';
  const studentOrgName = effectiveStudent?.organizationName || "SHEK's Global Platform";

  const perf = liveData?.performance || {
    totalEnrolled: displayEnrollments.length,
    inProgress: displayEnrollments.filter((e) => e.status === 'IN_PROGRESS' || (e.progress > 0 && e.progress < 100)).length,
    completed: displayEnrollments.filter((e) => e.status === 'COMPLETED' || e.progress >= 100).length,
    averageQuizScore: 0,
    totalQuizzesAttempted: 0,
    quizPassPercentage: 0,
    overallProgress: 0,
    completedLessonsCount: 0,
    learningStreak: 0,
    points: 0,
    level: 1,
    badges: [],
    certificates: [],
  };

  const effectiveInterviews: InterviewSchedule[] = liveData?.interviews || [];
  const effectiveExams: ScheduledExam[] = liveData?.exams || [];

  return (
    <div className="space-y-8">
      {/* Welcome & Gamification Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-md">
                Learner Portal · {studentOrgName}
              </span>
              <button
                type="button"
                onClick={() => setStreakModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-amber-400/25 hover:bg-amber-400/40 text-amber-200 border border-amber-300/40 font-bold backdrop-blur-md transition-all cursor-pointer shadow-xs hover:scale-105 active:scale-95"
                title="View LinkedIn-style Daily Puzzles & Streak Badges"
              >
                <Flame className="w-4 h-4 fill-amber-400 text-amber-400 animate-pulse" />
                <span>{streakDays}-Day Active Streak ({currentStreakBadge?.title || 'Consistor'})</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              </button>
              <button
                onClick={() => fetchLiveData(true)}
                disabled={isRefreshing || isLoadingLive}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer backdrop-blur-md"
                title="Refresh Live Student Records from MongoDB"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing || isLoadingLive ? 'animate-spin' : ''}`} />
                <span>{isLoadingLive ? 'Loading...' : isRefreshing ? 'Syncing...' : 'MongoDB Synced'}</span>
              </button>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {effectiveStudent?.firstName || 'Shekanna'}!
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm max-w-xl leading-relaxed">
              Authenticated as <strong>{studentDisplayName}</strong> ({effectiveStudent?.email || 'shekannah2003@gmail.com'}) · {effectiveStudent?.department || 'Core Software Architecture'} · {effectiveStudent?.branch || 'Bengaluru Campus'}.
            </p>
          </div>

          {/* Gamification Stats Card */}
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 shrink-0">
            <div className="text-center px-3 border-r border-white/20">
              <p className="text-2xl font-black text-amber-300">{perf.points}</p>
              <p className="text-[10px] uppercase font-bold tracking-wider text-blue-100">Points</p>
            </div>
            <div className="text-center px-3 border-r border-white/20">
              <p className="text-2xl font-black text-white">Lvl {perf.level}</p>
              <p className="text-[10px] uppercase font-bold tracking-wider text-blue-100">Senior</p>
            </div>
            <div className="text-center px-3 border-r border-white/20">
              <p className="text-2xl font-black text-emerald-300">{perf.badges.length}</p>
              <p className="text-[10px] uppercase font-bold tracking-wider text-blue-100">Badges</p>
            </div>
            <div
              onClick={() => setStreakModalOpen(true)}
              className="text-center px-3 cursor-pointer hover:bg-white/10 rounded-xl transition-all"
              title="Click to view all 13 Streak Badges up to 500 days and solve Daily Tech Puzzles"
            >
              <div className="flex items-center justify-center gap-1">
                <Flame className="w-4 h-4 fill-amber-400 text-amber-400 animate-bounce" />
                <p className="text-2xl font-black text-amber-300">{streakDays}d</p>
              </div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-amber-200 truncate max-w-[80px]">
                {currentStreakBadge?.title || 'Consistor'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Command & Search Bar inside Hero */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center gap-3 relative z-10">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-white/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search enrolled courses, modules, OS, DSA, Linux, quizzes, syllabus topics..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white/15 border border-white/25 text-white placeholder-blue-100 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 backdrop-blur-md shadow-inner"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setStreakModalOpen(true)}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-400/20 transition-all cursor-pointer"
              title="LinkedIn-style Daily Tech Puzzles & Streak Badges"
            >
              <Flame className="w-4 h-4 text-slate-950 fill-slate-950" />
              <span>Daily Puzzle</span>
              <span className="px-1.5 py-0.5 bg-black/15 rounded text-[10px] font-black">{streakDays}d</span>
            </button>
            <button
              onClick={() => setActiveTab('quiz')}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-400/20 transition-all"
            >
              <HelpCircle className="w-4 h-4 text-slate-950" />
              <span>Take Quiz</span>
            </button>
            <button
              onClick={() => setActiveTab('exams')}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center justify-center gap-1.5 backdrop-blur-md transition-all"
            >
              <Calendar className="w-4 h-4 text-blue-200" />
              <span>Exams</span>
            </button>
            <button
              onClick={() => setActiveTab('interviews')}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center justify-center gap-1.5 backdrop-blur-md transition-all"
            >
              <Video className="w-4 h-4 text-blue-200" />
              <span>Interviews</span>
            </button>
            <button
              onClick={() => setActiveTab('webinars')}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-400/20 transition-all"
            >
              <Video className="w-4 h-4 text-slate-950" />
              <span>Live Classes</span>
            </button>
            <button
              onClick={() => setActiveTab('certificates')}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center justify-center gap-1.5 backdrop-blur-md transition-all"
            >
              <Award className="w-4 h-4 text-amber-300" />
              <span>Certificates</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION: PROMINENT LEARNING REMINDERS BANNER */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 rounded-3xl p-6 sm:p-8 text-slate-950 shadow-xl border border-amber-400">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-950 text-amber-300">
                UNIQUE SHEK'sLMS FEATURE
              </span>
              <span className="text-[11px] font-bold text-slate-900 bg-amber-400/50 px-2.5 py-0.5 rounded-full border border-amber-300">
                ⏰ Daily Study Alarm: {reminderSettings.enabled ? `Active at ${reminderSettings.time}` : 'Disabled'}
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
              Don't Forget to Learn. SHEK'sLMS Reminds You.
            </h3>
            <p className="text-xs sm:text-sm font-medium leading-relaxed max-w-2xl text-slate-900">
              Set your preferred learning time and receive reminders when you forget to attend your scheduled learning sessions. Never lose your learning streak or fall behind in your industrial capstone milestones.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs font-bold">
              <div className="flex items-center gap-2 bg-amber-400/40 p-2 rounded-xl border border-amber-300">
                <Clock className="w-4 h-4 text-slate-950 shrink-0" />
                <span>Daily Custom Time Slots</span>
              </div>
              <div className="flex items-center gap-2 bg-amber-400/40 p-2 rounded-xl border border-amber-300">
                <Bell className="w-4 h-4 text-slate-950 shrink-0" />
                <span>Browser &amp; In-App Alerts</span>
              </div>
              <div className="flex items-center gap-2 bg-amber-400/40 p-2 rounded-xl border border-amber-300">
                <CheckCircle2 className="w-4 h-4 text-slate-950 shrink-0" />
                <span>Streak Safeguard &amp; Snooze</span>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2.5 justify-center">
            <button
              onClick={() => setReminderModalOpen(true)}
              className="px-6 py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-900 text-amber-300 font-black text-xs sm:text-sm shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-105"
            >
              <Bell className="w-4 h-4 text-amber-400" />
              <span>Configure My Reminders</span>
            </button>
            <button
              onClick={() => playAlarmChime()}
              className="px-4 py-2 rounded-xl bg-amber-400/60 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-amber-300"
            >
              <Volume2 className="w-3.5 h-3.5 text-slate-950" />
              <span>Test Alarm Sound</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Dashboard Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('courses')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'courses'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Enrolled Courses & Syllabus ({displayEnrollments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('quiz')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'quiz'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <HelpCircle className="w-4 h-4 text-amber-500" />
          <span>Take Quiz & Assessments</span>
        </button>

        <button
          onClick={() => setActiveTab('interviews')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'interviews'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Video className="w-4 h-4" />
          <span>Technical Interviews ({effectiveInterviews.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('exams')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'exams'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Scheduled Exams ({effectiveExams.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('projects')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'projects'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <GitBranch className="w-4 h-4" />
          <span>Capstone Projects ({projectSubmissions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('certificates')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'certificates'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Certificates & Badges ({allCertificates.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('simulation')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'simulation'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>AI Scenario Simulator (2026)</span>
        </button>

        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'catalog'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Browse Catalog</span>
        </button>

        <button
          onClick={() => setActiveTab('webinars')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'webinars'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Video className="w-4 h-4 text-emerald-400" />
          <span>Live Masterclasses & Webinars</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in fade-in">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Courses</p>
                <p className="text-2xl font-black text-slate-900 mt-0.5">{perf.totalEnrolled}</p>
                <p className="text-[11px] text-blue-600 font-semibold mt-1">
                  {perf.inProgress} in progress · {perf.completed} completed
                </p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
                <BookOpen className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Upcoming Interviews</p>
                <p className="text-2xl font-black text-purple-600 mt-0.5">{effectiveInterviews.length}</p>
                <p className="text-[11px] text-purple-700 font-semibold mt-1">
                  {effectiveInterviews.length > 0 ? `Next: ${effectiveInterviews[0].dateTime}` : 'No upcoming interviews'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
                <Video className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Scheduled Exams</p>
                <p className="text-2xl font-black text-amber-600 mt-0.5">{effectiveExams.length}</p>
                <p className="text-[11px] text-amber-700 font-semibold mt-1">
                  {effectiveExams.length > 0 ? `Next: ${effectiveExams[0].title}` : 'No upcoming exams registered'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
                <Calendar className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Project Submissions</p>
                <p className="text-2xl font-black text-emerald-600 mt-0.5">{projectSubmissions.length}</p>
                <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                  {projectSubmissions.length > 0 ? 'Verified submissions' : '0 submitted · No reviews yet'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                <GitBranch className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Primary Action Card: Continue Main Course or Honest Zero-State */}
          {primaryEnrollment ? (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 uppercase tracking-wide border border-blue-200">
                    Active Learning Focus
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    Batch Timing: {primaryEnrollment.course.scheduleTiming || 'Mon-Fri 7:30 PM - 9:00 PM IST'}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">{primaryEnrollment.course.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {primaryEnrollment.course.description}
                </p>

                {/* Module Syllabus Telemetry */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-bold">
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <CheckCheck className="w-4 h-4 text-emerald-600" />
                    <span>
                      {
                        primaryEnrollment.course.modules.filter(
                          (m) =>
                            m.lessons.length > 0 &&
                            m.lessons.every((l) => primaryEnrollment.completedLessons.includes(l.id))
                        ).length
                      }{' '}
                      of {primaryEnrollment.course.modules.length} Modules Completed
                    </span>
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200">
                    {primaryEnrollment.course.modules.length -
                      primaryEnrollment.course.modules.filter(
                        (m) =>
                          m.lessons.length > 0 &&
                          m.lessons.every((l) => primaryEnrollment.completedLessons.includes(l.id))
                      ).length}{' '}
                    Modules Remaining
                  </span>
                  <button
                    onClick={() => setActiveTab('courses')}
                    className="text-xs text-blue-600 hover:underline font-semibold ml-auto"
                  >
                    View Full Syllabus & Ticks →
                  </button>
                </div>

                {/* Progress bar */}
                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs text-slate-600 font-semibold mb-1.5">
                    <span>Course Progress: {primaryEnrollment.progress}%</span>
                    <span>
                      {primaryEnrollment.completedLessons.length} /{' '}
                      {primaryEnrollment.course.modules.flatMap((m) => m.lessons).length} Lessons Completed
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full transition-all duration-300"
                      style={{ width: `${primaryEnrollment.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <button
                  onClick={() => setActiveCoursePlayerId(primaryEnrollment.courseId)}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Resume Course Player</span>
                </button>
                {allCertificates.length > 0 ? (
                  <button
                    onClick={() => setSelectedCert(allCertificates[0])}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span>View Verified Certificate</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveTab('certificates')}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span>Certificates Portal (0 Earned)</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4 animate-in fade-in">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center">
                <BookOpen className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-xl font-bold text-slate-900">Welcome to SHEK'sLMS!</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  You are not enrolled in any training tracks yet. Explore our subsidized course catalog below and enroll in your first course to begin.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('courses')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Browse Available Courses &amp; Enroll</span>
              </button>
            </div>
          )}

          {/* 12-Week Interactive Study Streak & Learning Heatmap */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">
                  Continuous Engagement Telemetry
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  12-Week Study Streak &amp; Learning Activity Matrix
                </h3>
                <p className="text-xs text-slate-500">
                  84-day activity log: video modules finished, assessments passed, daily quizzes, and code commits
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStreakModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white flex items-center gap-1.5 shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  title="Play LinkedIn-style Daily Tech Puzzle & View 13 Streak Badges"
                >
                  <Flame className="w-4 h-4 text-white fill-white" />
                  <span>{streakDays}-Day Streak ({currentStreakBadge?.title}) · Play Daily Puzzle</span>
                  <Award className="w-3.5 h-3.5 text-amber-200" />
                </button>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {streakDays > 0 ? `${streakDays} Days Consistency Recorded` : 'Start learning today to build your streak'}
                </span>
              </div>
            </div>

            {/* Matrix Heatmap */}
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[680px] space-y-2">
                <div className="flex text-[10px] font-semibold text-slate-400 justify-between px-1">
                  <span>Week 1</span>
                  <span>Week 3</span>
                  <span>Week 6</span>
                  <span>Week 9</span>
                  <span>Week 12 (Current)</span>
                </div>
                <div className="grid grid-flow-col grid-rows-7 gap-1.5 w-full">
                  {(() => {
                    const realActivityDates = new Set(
                      (liveData?.recentActivity || []).map((a: any) =>
                        new Date(a.timestamp).toISOString().split('T')[0]
                      )
                    );
                    const todayIso = new Date().toISOString().split('T')[0];
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);
                    const yesterdayIso = yesterday.toISOString().split('T')[0];
                    if (perf.learningStreak >= 1) realActivityDates.add(todayIso);
                    if (perf.learningStreak >= 2) realActivityDates.add(yesterdayIso);

                    return Array.from({ length: 84 }).map((_, i) => {
                      const d = new Date();
                      d.setDate(d.getDate() - (83 - i));
                      const iso = d.toISOString().split('T')[0];
                      const hasActivity = realActivityDates.has(iso);
                      const title = hasActivity
                        ? `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: Active Learning Recorded (Syllabus & Assessment)`
                        : `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: Rest Day (No activity recorded)`;

                      return (
                        <div
                          key={i}
                          title={title}
                          className={`h-3.5 w-full rounded-xs transition-all cursor-pointer ${
                            hasActivity
                              ? 'bg-emerald-600 hover:ring-2 hover:ring-emerald-400'
                              : 'bg-slate-100 hover:bg-slate-200'
                          }`}
                        />
                      );
                    });
                  })()}
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>Mon · Wed · Fri · Sun</span>
                  <div className="flex items-center gap-1.5">
                    <span>Less</span>
                    <span className="w-2.5 h-2.5 rounded-xs bg-slate-100" />
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-200" />
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-400" />
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
                    <span>More</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Two-Column Layout: Next Interview & Scheduled Exams */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Next Technical Mock Interview */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                    <Video className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Next Technical Mock Interview</h4>
                    <p className="text-[11px] text-slate-500">Scheduled by Placement & Architecture Team</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('interviews')}
                  className="text-xs text-blue-600 font-bold hover:underline"
                >
                  View All ({effectiveInterviews.length})
                </button>
              </div>

              {effectiveInterviews[0] ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h5 className="text-xs font-bold text-slate-900">{effectiveInterviews[0].title}</h5>
                      <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                        Target Role: <strong className="text-purple-700">{effectiveInterviews[0].roleTarget}</strong>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Company: {effectiveInterviews[0].companyTarget} · Interviewer: {effectiveInterviews[0].interviewerName}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 uppercase">
                      Confirmed
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-600 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-purple-600" />
                      {effectiveInterviews[0].dateTime}
                    </span>
                    <a
                      href={effectiveInterviews[0].meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-purple-600 text-white hover:bg-purple-700 shadow-xs transition-colors"
                    >
                      <Video className="w-3 h-3" />
                      <span>Join Google Meet</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-slate-50/60 border border-dashed border-slate-200 text-center space-y-2">
                  <Video className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">No Upcoming Technical Mock Interviews</p>
                  <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                    You have not registered for an evaluation session yet. Check available interview slots in the Interviews tab.
                  </p>
                </div>
              )}
            </div>

            {/* Right: Next Scheduled Exam */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Upcoming Examination</h4>
                    <p className="text-[11px] text-slate-500">Timed Online Knowledge Check</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('exams')}
                  className="text-xs text-blue-600 font-bold hover:underline"
                >
                  View All ({effectiveExams.length})
                </button>
              </div>

              {effectiveExams[0] ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h5 className="text-xs font-bold text-slate-900">{effectiveExams[0].title}</h5>
                      <p className="text-[11px] text-blue-600 font-semibold mt-0.5">{effectiveExams[0].courseTitle}</p>
                      <p className="text-[11px] text-slate-500">
                        Duration: {effectiveExams[0].durationMinutes} mins · Total Marks: {effectiveExams[0].totalMarks}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 uppercase">
                      Upcoming
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-600 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      {effectiveExams[0].dateTime}
                    </span>
                    <button
                      onClick={() => setActiveCoursePlayerId(primaryEnrollment.courseId)}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition-colors"
                    >
                      Enter Assessment Hall
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-slate-50/60 border border-dashed border-slate-200 text-center space-y-2">
                  <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">No Scheduled Examinations Registered</p>
                  <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                    Complete your coursework and quizzes to qualify for upcoming formal proctored examinations.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Gamification Badges Carousel */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Your Earned Achievement Badges</h4>
                <p className="text-[11px] text-slate-500">Recognizing continuous learning consistency &amp; milestone achievements</p>
              </div>
              <button
                type="button"
                onClick={() => setStreakModalOpen(true)}
                className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 hover:border-amber-300 transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95"
                title="View LinkedIn-style Streak Badges (up to 500 days)"
              >
                <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span>{streakDays} Days · {currentStreakBadge?.title || 'Consistor'}</span>
                <span className="text-[10px] text-blue-600 font-bold ml-1">View All 13 Badges &rarr;</span>
              </button>
            </div>

            {perf.badges && perf.badges.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {perf.badges.map((badge: any) => (
                  <div
                    key={badge.id}
                    className="p-4 rounded-xl border border-slate-200/80 bg-gradient-to-b from-slate-50 to-white flex items-center gap-3.5 shadow-2xs"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold shrink-0">
                      <Award className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-slate-900">{badge.name}</h5>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{badge.description}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Awarded {new Date(badge.awardedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
                <Award className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                <p className="font-semibold text-slate-700">No Achievement Badges Yet</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Complete lessons and pass technical assessments to earn verified badges.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ENROLLED COURSES & SYLLABUS */}
      {activeTab === 'courses' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">My Enrolled Programs & Syllabi</h2>
              <p className="text-xs text-slate-500">
                Track module-by-module completion ticks, remaining chapters, and interactive syllabi
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('quiz')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors shadow-xs"
              >
                <HelpCircle className="w-3.5 h-3.5 text-slate-950" />
                <span>Take Knowledge Quiz</span>
              </button>
              <button
                onClick={() => setActiveTab('catalog')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Explore More Courses</span>
              </button>
            </div>
          </div>

          {displayEnrollments.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-2xl mx-auto space-y-4 shadow-sm">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
                <BookOpen className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-900">No Enrolled Courses Yet</h3>
                <p className="text-sm text-slate-500">
                  You have not enrolled in any training tracks yet. All courses are subsidized strictly below ₹800. Choose a course below to start learning immediately.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="px-5 py-2.5 rounded-xl font-bold text-xs bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
                >
                  Browse Course Catalog
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayEnrollments.map((enr) => {
                const course = enr.course;
                const totalMods = course.modules.length;
                const completedLessonsSet = new Set(enr.completedLessons);
                const totalLessons = course.modules.flatMap((m) => m.lessons).length;
                const completedLessonsCount = enr.completedLessons.length;
                const isExpanded = !!expandedCourseSyllabus[enr.id];

                // Module completed calculation: All lessons inside module must be completed
                const completedModsCount = course.modules.filter(
                  (mod) => mod.lessons.length > 0 && mod.lessons.every((l) => completedLessonsSet.has(l.id))
                ).length;
                const remainingModsCount = totalMods - completedModsCount;

                return (
                  <div
                    key={enr.id}
                    className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wide">
                            {enr.course.category}
                          </span>
                          <h3 className="text-base font-bold text-slate-900 mt-0.5">{enr.course.title}</h3>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            enr.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}
                        >
                          {enr.status === 'COMPLETED' ? 'Completed' : `${enr.progress}% Done`}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-2 line-clamp-2">{enr.course.description}</p>

                      {/* Batch & Instructor Details */}
                      <div className="mt-4 p-3 rounded-xl bg-slate-50 text-xs text-slate-600 space-y-1">
                        <p>
                          <strong>Trainer:</strong> {enr.course.trainer?.name || enr.course.instructor} (
                          {enr.course.trainer?.company || "SHEK's Global Platform"})
                        </p>
                        <p>
                          <strong>Schedule:</strong> {enr.course.scheduleTiming}
                        </p>
                        <p>
                          <strong>Batch Start:</strong> {enr.course.batchStartDate}
                        </p>
                      </div>

                      {/* Module Syllabus Completion Status & Telemetry */}
                      <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="flex items-center gap-1.5 text-blue-700">
                            <CheckCheck className="w-4 h-4 text-emerald-600" />
                            <span>
                              {completedModsCount} of {totalMods} Modules Completed
                            </span>
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                            {remainingModsCount > 0
                              ? `${remainingModsCount} Modules Remaining`
                              : 'All Modules Completed (100%)'}
                          </span>
                        </div>

                        {/* Overall Course Progress Bar */}
                        <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-blue-600 to-emerald-500 h-full rounded-full transition-all duration-300"
                            style={{ width: `${enr.progress}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>
                            {completedLessonsCount} of {totalLessons} lessons completed
                          </span>
                          <span className="font-extrabold text-blue-600">{enr.progress}% Completed</span>
                        </div>

                        {/* Toggle Detailed Syllabus Accordion */}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCourseSyllabus((prev) => ({ ...prev, [enr.id]: !prev[enr.id] }))
                          }
                          className="w-full mt-1 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-slate-700 hover:text-blue-600 transition-colors"
                        >
                          <span className="flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-blue-600" />
                            <span>
                              {isExpanded
                                ? 'Hide Detailed Syllabus & Ticks'
                                : 'View Detailed Syllabus, Modules & Ticks'}
                            </span>
                          </span>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* Detailed Syllabus & Modules Accordion */}
                      {isExpanded && (
                        <div className="mt-3 space-y-3 pt-3 border-t border-slate-100 animate-in fade-in">
                          {course.modules.map((mod, modIdx) => {
                            const modCompletedCount = mod.lessons.filter((l) => completedLessonsSet.has(l.id)).length;
                            const isModCompleted =
                              mod.lessons.length > 0 && modCompletedCount === mod.lessons.length;
                            const modPercent =
                              mod.lessons.length > 0
                                ? Math.round((modCompletedCount / mod.lessons.length) * 100)
                                : 0;

                            return (
                              <div
                                key={mod.id}
                                className="p-3 rounded-xl border border-slate-200 bg-white space-y-2 shadow-2xs"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] flex items-center justify-center">
                                        {modIdx + 1}
                                      </span>
                                      <h4 className="text-xs font-bold text-slate-900">{mod.title}</h4>
                                    </div>
                                    <p className="text-[10px] text-slate-500 ml-7">
                                      {modCompletedCount}/{mod.lessons.length} lessons done · {modPercent}%
                                    </p>
                                  </div>

                                  {isModCompleted ? (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 shrink-0">
                                      <Check className="w-3 h-3 text-emerald-700 stroke-[3]" />
                                      <span>100% Done</span>
                                    </span>
                                  ) : modCompletedCount > 0 ? (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                                      ⏳ {modPercent}%
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 shrink-0">
                                      ○ Remaining
                                    </span>
                                  )}
                                </div>

                                {/* Module Mini Progress Bar */}
                                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all ${
                                      isModCompleted ? 'bg-emerald-500' : 'bg-blue-500'
                                    }`}
                                    style={{ width: `${modPercent}%` }}
                                  />
                                </div>

                                {/* Lessons with Ticks */}
                                <div className="space-y-1.5 pt-1 pl-1">
                                  {mod.lessons.map((les) => {
                                    const isDone = completedLessonsSet.has(les.id);
                                    return (
                                      <div
                                        key={les.id}
                                        className={`p-2 rounded-lg text-xs flex items-center justify-between gap-2 transition-all ${
                                          isDone
                                            ? 'bg-emerald-50/70 border border-emerald-200/60'
                                            : 'bg-slate-50 border border-slate-200/50'
                                        }`}
                                      >
                                        <div className="flex items-center gap-2 min-w-0">
                                          {isDone ? (
                                            <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                                            </span>
                                          ) : (
                                            <span className="w-5 h-5 rounded-full border-2 border-slate-300 text-slate-400 flex items-center justify-center text-[10px] shrink-0 font-bold">
                                              ○
                                            </span>
                                          )}
                                          <div className="min-w-0">
                                            <p
                                              className={`text-xs font-semibold truncate ${
                                                isDone ? 'text-emerald-950 font-bold' : 'text-slate-800'
                                              }`}
                                            >
                                              {les.title}
                                            </p>
                                            <p className="text-[10px] text-slate-400">
                                              {les.type} · {les.durationMinutes} mins
                                            </p>
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              updateLessonProgress(enr.courseId, les.id, !isDone)
                                            }
                                            className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${
                                              isDone
                                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                                            }`}
                                            title={isDone ? 'Click to uncheck' : 'Click to mark complete'}
                                          >
                                            {isDone ? '✓ Done (Undo)' : 'Mark Done'}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setActiveCoursePlayerId(enr.courseId)}
                                            className="px-2 py-1 rounded-md text-[10px] font-bold bg-blue-600 text-white hover:bg-blue-700"
                                          >
                                            Study →
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      {(() => {
                        const courseCert = allCertificates.find((c) => c.courseId === enr.courseId);
                        if (courseCert) {
                          return (
                            <button
                              onClick={() => setSelectedCert(courseCert)}
                              className="text-xs font-bold text-slate-600 hover:text-blue-600 flex items-center gap-1"
                            >
                              <Award className="w-3.5 h-3.5 text-amber-500" />
                              <span>View Certificate</span>
                            </button>
                          );
                        }
                        return (
                          <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                            <Award className="w-3.5 h-3.5 text-slate-300" />
                            <span>In Progress ({enr.progress}%)</span>
                          </span>
                        );
                      })()}

                      <button
                        onClick={() => setActiveCoursePlayerId(enr.courseId)}
                        className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>{enr.status === 'COMPLETED' ? 'Review Material' : 'Resume Player'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* SECTION B: AVAILABLE COURSES (< ₹800 SUBSIDIZED) */}
          {availableCourses.length > 0 && (
            <div className="mt-10 pt-8 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Available Courses (Subsidized &lt; ₹800)</h3>
                  <p className="text-xs text-slate-500">Self-enroll in top industry programs subsidized for learners</p>
                </div>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                  {availableCourses.length} Available
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {availableCourses.slice(0, 6).map((c) => (
                  <div
                    key={c.id}
                    className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-blue-300 transition-all shadow-xs flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-600 uppercase">{c.category}</span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {c.price || '₹599'}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{c.title}</h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2">{c.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-medium">
                        {c.modules.flatMap((m) => m.lessons).length} Lessons
                      </span>
                      <button
                        type="button"
                        onClick={() => handleEnrollClick(c.id, c.title, c.price)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-xs transition-colors"
                      >
                        {parsePriceValue(c.price) > 0 ? `Pay ${c.price || ""} &amp; Enroll` : "Enroll Now"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION C: RECOMMENDED CAREER TRACKS */}
          <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-amber-400/20 px-2.5 py-0.5 rounded-full border border-amber-300/30">
                  AI-Recommended Tracks
                </span>
                <h3 className="text-base font-bold mt-1 text-white">Recommended Next Steps Based on Your Profile</h3>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendedCourses.map((rc, idx) => (
                <div key={rc.id} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <p className="text-xs font-bold text-amber-300">Track {idx + 1}: {rc.title}</p>
                  <p className="text-[11px] text-slate-300 line-clamp-2">{rc.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2.5: INTERACTIVE QUIZ & ASSESSMENTS */}
      {activeTab === 'quiz' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-300/30">
                Interactive Knowledge Evaluation Hall
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                Practice Quizzes & Domain Assessments
              </h2>
              <p className="text-xs text-blue-200 max-w-xl leading-relaxed">
                Take timed multiple-choice assessments across all technical tracks (OS, DSA, Networking, Linux, Data Analytics, System Design, MERN, Gen AI). Receive instant grading and comprehensive technical explanations.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center">
                <p className="text-xs text-blue-200">Passing Grade</p>
                <p className="text-xl font-black text-amber-300">80%</p>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center">
                <p className="text-xs text-blue-200">XP per Pass</p>
                <p className="text-xl font-black text-emerald-300">+50 Points</p>
              </div>
            </div>
          </div>

          {/* Subject Selector Bar */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Select Assessment Subject:
            </p>
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {Object.values(QUIZ_BANK).map((subj) => {
                const isSelected = selectedQuizCourseId === subj.courseId;
                return (
                  <button
                    key={subj.courseId}
                    type="button"
                    onClick={() => {
                      setSelectedQuizCourseId(subj.courseId);
                      setQuizAnswers({});
                      setQuizSubmitted(false);
                      setQuizScore(null);
                    }}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>{subj.subjectTitle.split('(')[0].trim()}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {subj.questions.length} Qs
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Quiz Card */}
          {activeSubjectQuiz && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                    {activeSubjectQuiz.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">{activeSubjectQuiz.subjectTitle}</h3>
                  <p className="text-xs text-slate-500">
                    {activeSubjectQuiz.questions.length} Questions · {activeSubjectQuiz.timeLimitMinutes} Minutes · 10 Points Each (Total 50 Points)
                  </p>
                </div>

                {quizSubmitted && quizScore !== null && (
                  <div
                    className={`px-4 py-2 rounded-2xl text-center border ${
                      quizScore >= activeSubjectQuiz.passingScore
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-rose-50 text-rose-800 border-rose-300'
                    }`}
                  >
                    <p className="text-[10px] uppercase font-bold tracking-wider">Evaluation Result</p>
                    <p className="text-xl font-black">
                      {quizScore}% {quizScore >= activeSubjectQuiz.passingScore ? 'PASSED (Grade A)' : 'NEEDS PRACTICE'}
                    </p>
                  </div>
                )}
              </div>

              {/* Celebration Banner if Passed */}
              {quizSubmitted && quizScore !== null && quizScore >= activeSubjectQuiz.passingScore && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white flex items-center justify-between gap-4 shadow-md animate-in fade-in">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-black text-xl">
                      🎉
                    </div>
                    <div>
                      <p className="text-sm font-bold">Outstanding Performance! Assessment Passed!</p>
                      <p className="text-xs text-emerald-100">
                        You scored {quizScore}% on this evaluation. +50 XP has been credited to your active learning streak.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveCoursePlayerId(activeSubjectQuiz.courseId)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-white text-emerald-800 hover:bg-emerald-50 shrink-0 shadow-sm transition-all"
                  >
                    Continue Course Player →
                  </button>
                </div>
              )}

              {/* Questions List */}
              <div className="space-y-6">
                {activeSubjectQuiz.questions.map((q, qIdx) => {
                  const selectedOptId = quizAnswers[q.id];
                  const isCorrect = selectedOptId === q.correctOptionId;

                  return (
                    <div
                      key={q.id}
                      className={`p-5 rounded-2xl border transition-all ${
                        quizSubmitted
                          ? isCorrect
                            ? 'border-emerald-300 bg-emerald-50/20'
                            : 'border-rose-300 bg-rose-50/20'
                          : 'border-slate-200 bg-slate-50/40 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-start gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {qIdx + 1}
                          </span>
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                            {q.prompt}
                          </h4>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 shrink-0">
                          {q.points} Points
                        </span>
                      </div>

                      {/* Options */}
                      <div className="space-y-2 pl-8.5">
                        {q.options.map((opt) => {
                          const isOptionSelected = selectedOptId === opt.id;
                          const isOptionCorrect = q.correctOptionId === opt.id;

                          let optionClass = 'border-slate-200 bg-white hover:border-blue-300';
                          if (isOptionSelected && !quizSubmitted) {
                            optionClass = 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-500';
                          }
                          if (quizSubmitted) {
                            if (isOptionCorrect) {
                              optionClass =
                                'border-emerald-500 bg-emerald-100/70 text-emerald-950 font-semibold ring-1 ring-emerald-500';
                            } else if (isOptionSelected && !isOptionCorrect) {
                              optionClass =
                                'border-rose-500 bg-rose-100/70 text-rose-950 ring-1 ring-rose-500';
                            }
                          }

                          return (
                            <div
                              key={opt.id}
                              onClick={() => {
                                if (!quizSubmitted) {
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                                }
                              }}
                              className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 cursor-pointer transition-all ${optionClass}`}
                            >
                              <div className="flex items-center gap-2.5">
                                <span
                                  className={`w-5 h-5 rounded-full border text-[10px] font-bold flex items-center justify-center ${
                                    isOptionSelected
                                      ? 'bg-blue-600 border-blue-600 text-white'
                                      : 'border-slate-300 text-slate-500'
                                  }`}
                                >
                                  {opt.id.slice(-1).toUpperCase()}
                                </span>
                                <span className="text-slate-800">{opt.text}</span>
                              </div>

                              {quizSubmitted && isOptionCorrect && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-600 text-white flex items-center gap-1">
                                  <Check className="w-3 h-3 stroke-[3]" />
                                  <span>Correct Answer</span>
                                </span>
                              )}
                              {quizSubmitted && isOptionSelected && !isOptionCorrect && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white">
                                  Your Choice
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation box after submission */}
                      {quizSubmitted && (
                        <div className="mt-3 ml-8.5 p-3.5 rounded-xl bg-slate-900 text-slate-100 text-xs space-y-1 animate-in fade-in">
                          <p className="font-bold flex items-center gap-1.5 text-amber-400">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Technical Explanation & Key Concept:</span>
                          </p>
                          <p className="text-slate-300 leading-relaxed pl-5 font-mono text-[11px]">
                            {q.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Actions Bar */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  {Object.keys(quizAnswers).length} of {activeSubjectQuiz.questions.length} Questions Answered
                </span>

                <div className="flex items-center gap-2">
                  {quizSubmitted ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuizSubmitted(false);
                        setQuizAnswers({});
                        setQuizScore(null);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retake Assessment</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        let earned = 0;
                        const total = activeSubjectQuiz.questions.length * 10;
                        activeSubjectQuiz.questions.forEach((q) => {
                          if (quizAnswers[q.id] === q.correctOptionId) {
                            earned += q.points;
                          }
                        });
                        const calculatedScore = Math.round((earned / total) * 100);
                        setQuizScore(calculatedScore);
                        setQuizSubmitted(true);

                        // Sync quiz submission to MongoDB backend
                        const token = typeof localStorage !== 'undefined' ? localStorage.getItem('sheks_lms_token') : null;
                        fetch(`${API_BASE_URL}/api/v1/auth/save-quiz`, {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            ...(token ? { Authorization: `Bearer ${token}` } : {}),
                          },
                          body: JSON.stringify({
                            userEmail: currentUser?.email || 'shekannah2003@gmail.com',
                            courseId: selectedQuizCourseId,
                            subjectTitle: activeSubjectQuiz.subjectTitle,
                            score: calculatedScore,
                            passed: calculatedScore >= 70,
                            answers: quizAnswers,
                          }),
                        }).catch((err) => {
                          console.warn('[MongoDB Quiz Sync Notice]', err);
                        });
                      }}
                      disabled={Object.keys(quizAnswers).length === 0}
                      className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Quiz for Evaluation</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TECHNICAL INTERVIEWS */}
      {activeTab === 'interviews' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Placement & Technical Mock Interviews</h2>
              <p className="text-xs text-slate-500">
                1-on-1 architecture evaluations and employer recruitment screenings
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
              {effectiveInterviews.length} Scheduled
            </span>
          </div>

          {effectiveInterviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {effectiveInterviews.map((interview) => (
                <div
                  key={interview.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:border-purple-300 transition-all space-y-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700">
                        <Video className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{interview.title}</h3>
                        <p className="text-xs text-purple-700 font-semibold mt-0.5">
                          Target Role: {interview.roleTarget}
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                      {interview.status}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 text-xs text-slate-600 space-y-1.5">
                    <p>
                      <strong>Target Company:</strong> {interview.companyTarget}
                    </p>
                    <p>
                      <strong>Technical Interviewer:</strong> {interview.interviewerName}
                    </p>
                    <p className="flex items-center gap-1.5 text-slate-800 font-semibold pt-1">
                      <Clock className="w-3.5 h-3.5 text-purple-600" />
                      {interview.dateTime}
                    </p>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400">Google Meet link active 10 mins prior</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveInterviewForModal(interview)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>AI Mock Studio</span>
                      </button>
                      <a
                        href={interview.meetLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition-colors"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Join Meet</span>
                        <ExternalLink className="w-3 h-3 opacity-70" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 border border-slate-200 shadow-xs text-center space-y-4 max-w-xl mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
                <Video className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">No Technical Interviews Scheduled</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  You currently have no scheduled mock interviews or architecture evaluations. You will be invited to technical screening sessions as you complete higher-tier course modules.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('courses')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white transition-colors"
              >
                Resume Coursework
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SCHEDULED EXAMS */}
      {activeTab === 'exams' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Scheduled Exams & Certification Tests</h2>
              <p className="text-xs text-slate-500">
                Mandatory compliance mid-terms and capstone evaluation checks
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
              {effectiveExams.length} Upcoming
            </span>
          </div>

          {effectiveExams.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {effectiveExams.map((exam) => (
                <div
                  key={exam.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:border-amber-300 transition-all space-y-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{exam.title}</h3>
                        <p className="text-xs text-blue-600 font-semibold mt-0.5">{exam.courseTitle}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                      {exam.status}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 text-xs text-slate-600 space-y-1.5">
                    <p>
                      <strong>Scheduled Date & Time:</strong> {exam.dateTime}
                    </p>
                    <p>
                      <strong>Examination Duration:</strong> {exam.durationMinutes} Minutes
                    </p>
                    <p>
                      <strong>Maximum Marks:</strong> {exam.totalMarks} Marks (Passing threshold: 75%)
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Proctored & auto-graded</span>
                    <button
                      onClick={() => setActiveExamForModal(exam)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition-colors"
                    >
                      <span>Start Online Exam</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 border border-slate-200 shadow-xs text-center space-y-4 max-w-xl mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
                <Calendar className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">No Scheduled Examinations</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  You are not currently registered for proctored examinations. Keep progressing through your modules and complete lesson quizzes to qualify.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('quiz')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white transition-colors"
              >
                Practice Knowledge Quizzes
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: INDUSTRIAL CAPSTONE PROJECTS */}
      {activeTab === 'projects' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Industrial Capstone Project Submissions</h2>
              <p className="text-xs text-slate-500">
                Real-world repos, mentor code evaluations, and architectural defenses
              </p>
            </div>
            <button
              onClick={() => setSubmitModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Submit Capstone Repo</span>
            </button>
          </div>

          <div className="space-y-4">
            {projectSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:border-blue-300 transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                      {sub.courseTitle}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{sub.projectTitle}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Submitted on {sub.submittedDate}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    {sub.grade && (
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Grade: {sub.grade}
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        sub.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : sub.status === 'NEEDS_CHANGES'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {sub.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Feedback Box */}
                {sub.mentorFeedback && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 space-y-1">
                    <p className="font-bold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Mentor Evaluation & Review Notes:</span>
                    </p>
                    <p className="text-slate-600 leading-relaxed pl-5.5">{sub.mentorFeedback}</p>
                  </div>
                )}

                {/* Links */}
                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
                  <a
                    href={sub.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-slate-700 hover:text-slate-900 font-semibold"
                  >
                    <GitBranch className="w-4 h-4" />
                    <span>View GitHub Repository</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>

                  {sub.liveDemoUrl && (
                    <a
                      href={sub.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>View Live Production Deployment</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: VERIFIABLE CERTIFICATES */}
      {activeTab === 'certificates' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Verifiable Credentials & Certifications</h2>
              <p className="text-xs text-slate-500">
                Official certificates awarded upon passing assessments and capstones
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {allCertificates.length} Certificates Earned
            </span>
          </div>

          {allCertificates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {allCertificates.map((cert) => (
                <div
                  key={cert.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:border-amber-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                          <Award className="w-5 h-5 text-amber-600" />
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                          Official Certification
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-500">{cert.certificateCode}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 mt-4 leading-snug">
                      {cert.courseTitle}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">Recipient: {cert.recipientName}</p>

                    <div className="mt-4 p-3 rounded-xl bg-slate-50 text-xs text-slate-600 space-y-1">
                      <p>
                        <strong>Issued By:</strong> {cert.organizationName}
                      </p>
                      <p>
                        <strong>Award Date:</strong> {cert.issuedDate}
                      </p>
                      <p>
                        <strong>Score:</strong> {cert.grade}% Pass
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Cryptographically Valid
                    </span>
                    <button
                      onClick={() => setSelectedCert(cert)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>View & Verify</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 border border-slate-200 shadow-xs text-center space-y-4 max-w-xl mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
                <Award className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">0 Verified Certificates Issued</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Official certificates are issued once you reach 100% completion in your enrolled course and score at least 80% on the final assessment.
                </p>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 text-left text-xs text-slate-600 space-y-1">
                <p className="font-bold text-slate-800">Current Closest Milestone:</p>
                <p>• Operating Systems Concepts: <strong>67% course progress</strong> (Assessment Passed: <strong>95%</strong>)</p>
                <p className="text-[11px] text-slate-500">Complete remaining lessons (Virtual Memory & File Systems) to unlock your verified credential.</p>
              </div>
              <button
                onClick={() => setActiveTab('courses')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
              >
                Continue Operating Systems
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 7: AI SCENARIO SIMULATOR (2026 FEATURE) */}
      {activeTab === 'simulation' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-blue-950 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-300/30">
                2026 Interactive Scenario Simulator
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                Real-World Workplace Simulations & Incident Practice
              </h2>
              <p className="text-xs text-blue-200 max-w-xl leading-relaxed">
                Test your architectural and compliance judgment against high-stakes enterprise scenarios. Receive instantaneous AI evaluation and vulnerability risk scores.
              </p>
            </div>

            {/* Scenario Selector Pills */}
            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              {simulationScenarios.map((scen, idx) => (
                <button
                  key={scen.id}
                  onClick={() => {
                    setActiveScenarioId(scen.id);
                    setSelectedDecisionId(null);
                    setSimulationSubmitted(false);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                    activeScenarioId === scen.id
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  <p className="text-[10px] text-amber-300">Scenario {idx + 1}</p>
                  <p className="truncate max-w-[180px]">{scen.title.split(':')[0]}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Active Scenario Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                    {currentScenario.category}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{currentScenario.title}</h3>
                </div>
              </div>

              {simulationSubmitted && chosenOption && (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                    chosenOption.isOptimal
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  Score: {chosenOption.score} / 100
                </span>
              )}
            </div>

            {/* Scenario Narrative Box */}
            <div className="p-5 rounded-2xl bg-slate-900 text-slate-200 text-xs sm:text-sm leading-relaxed space-y-2 border border-slate-800 shadow-inner">
              <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400">
                🚨 Live Incident Context
              </span>
              <p className="italic font-mono">{currentScenario.context}</p>
            </div>

            {/* Tactical Question */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">{currentScenario.question}</h4>

              <div className="space-y-3">
                {currentScenario.options.map((opt) => {
                  const isSelected = selectedDecisionId === opt.id;
                  const isOptimal = opt.isOptimal;

                  let borderClass = 'border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-white';
                  if (isSelected) {
                    borderClass = 'border-blue-600 bg-blue-50/60 shadow-xs ring-1 ring-blue-500';
                  }
                  if (simulationSubmitted) {
                    if (isOptimal) {
                      borderClass = 'border-emerald-600 bg-emerald-50/70 shadow-xs ring-1 ring-emerald-500';
                    } else if (isSelected && !isOptimal) {
                      borderClass = 'border-rose-600 bg-rose-50/70 shadow-xs ring-1 ring-rose-500';
                    }
                  }

                  return (
                    <div
                      key={opt.id}
                      onClick={() => !simulationSubmitted && setSelectedDecisionId(opt.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${borderClass}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-slate-900 uppercase tracking-wide">
                            {opt.label}
                          </span>
                          <p className="text-xs text-slate-700 leading-relaxed">{opt.text}</p>
                        </div>
                        {simulationSubmitted && isOptimal && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                      </div>

                      {simulationSubmitted && isSelected && (
                        <div className="mt-3 pt-3 border-t border-slate-200/70 text-xs">
                          <p className="font-bold text-slate-900 flex items-center gap-1.5 mb-1">
                            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                            <span>AI Diagnostic & Compliance Feedback:</span>
                          </p>
                          <p className="text-slate-600 leading-relaxed pl-5">{opt.analysis}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex items-center justify-between border-t border-slate-100">
              <span className="text-xs text-slate-400">
                AI simulator runs on Google Gemini inference engine
              </span>

              <div className="flex items-center gap-2">
                {simulationSubmitted ? (
                  <button
                    onClick={() => {
                      setSimulationSubmitted(false);
                      setSelectedDecisionId(null);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Try Another Decision</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setSimulationSubmitted(true)}
                    disabled={!selectedDecisionId}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Evaluate Decision With AI</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: BROWSE CATALOG */}
      {activeTab === 'catalog' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Explore Course Catalog</h2>
              <p className="text-xs text-slate-500">Browse and self-enroll in organizational curricula</p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses..."
                className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-48 sm:w-64"
              />
            </div>
          </div>

          {/* Categories Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Course Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
            {filteredCourses.map((c) => {
              const isEnrolled = displayEnrollments.some((e) => e.courseId === c.id);

              return (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-44 overflow-hidden bg-slate-100">
                      <img src={c.thumbnailUrl} alt={c.title} className="w-full h-full object-cover" />
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 text-white backdrop-blur-md">
                        {c.level}
                      </span>
                    </div>

                    <div className="p-5">
                      <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wide">
                        {c.category}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-1 leading-snug">{c.title}</h3>
                      <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {c.description}
                      </p>

                      <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {c.durationMinutes} mins
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                          {c.modules.flatMap((m) => m.lessons).length} Lessons
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    <div className="flex items-center justify-between mb-3 text-xs">
                      <span className="font-semibold text-slate-500">Student Fee</span>
                      <span className="font-black text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 text-[11px]">
                        {c.price || '₹599'} (Subsidized &lt; ₹800)
                      </span>
                    </div>
                    {isEnrolled ? (
                      <button
                        onClick={() => setActiveCoursePlayerId(c.id)}
                        className="w-full py-2.5 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
                      >
                        Continue Learning
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEnrollClick(c.id, c.title, c.price)}
                        className="w-full py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-colors"
                      >
                        {parsePriceValue(c.price) > 0 ? `Pay ${c.price || ""} &amp; Enroll` : "Enroll Now"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: LIVE WEBINARS & MASTERCLASSES (TalentLMS Module 8) */}
      {activeTab === 'webinars' && (
        <div className="space-y-8 animate-in fade-in">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl relative overflow-hidden">
            <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    Live Streaming Studio
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-blue-200">
                    TalentLMS Module 8: Communication & Collaboration
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                  Live Interactive Masterclasses & Virtual Classrooms
                </h2>
                <p className="text-blue-100 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
                  Join live engineering lectures, real-time code reviews, and direct Q&A with Founder Shekanna H and principal faculty.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    setActiveWebinarModal({
                      title: 'Operating Systems (OS): Kernel Internals, Virtual Memory Paging & Concurrency',
                      instructor: 'Shekanna H',
                      role: 'Chief LMS Architect & Founder',
                      phone: '7022615394',
                      attendees: 248,
                      time: 'LIVE NOW (7:30 PM - 9:00 PM IST)',
                    })
                  }
                  className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/25 transition-all"
                >
                  <Video className="w-4 h-4 text-slate-950" />
                  <span>Join Live Classroom</span>
                </button>
              </div>
            </div>
          </div>

          {/* Featured Live Now Card */}
          <div className="bg-white rounded-3xl border-2 border-emerald-500/30 overflow-hidden shadow-lg shadow-emerald-500/5">
            <div className="bg-emerald-50/50 p-4 border-b border-emerald-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                <span className="text-xs font-black uppercase tracking-wider text-rose-700">
                  Broadcast in Progress • 248 Active Learners Connected
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-600">
                Today, 7:30 PM - 9:00 PM IST
              </span>
            </div>

            <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-4 max-w-3xl">
                <div>
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800 uppercase tracking-wider">
                    Core Engineering Track
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-2">
                    Operating Systems (OS): Kernel Internals, Virtual Memory Paging & Concurrency
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Live hands-on dissection of memory management units (MMU), multi-level page tables, translation lookaside buffers (TLB), Peterson's algorithm, mutex locks, and Linux process scheduling in C.
                  </p>
                </div>

                {/* Speaker Identity Info */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 w-fit">
                  <img
                    src="/assets/developer-shekanna.jpg"
                    alt="Shekanna H"
                    className="w-11 h-11 rounded-full object-cover border-2 border-blue-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200';
                    }}
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900 text-xs">Shekanna H</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-purple-100 text-purple-800">
                        Chief LMS Architect
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 block font-mono">
                      Phone: 7022615394 • shekannah2003@gmail.com
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
                <button
                  onClick={() =>
                    setActiveWebinarModal({
                      title: 'Operating Systems (OS): Kernel Internals, Virtual Memory Paging & Concurrency',
                      instructor: 'Shekanna H',
                      role: 'Chief LMS Architect & Founder',
                      phone: '7022615394',
                      attendees: 248,
                      time: 'LIVE NOW (7:30 PM - 9:00 PM IST)',
                    })
                  }
                  className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <Video className="w-4 h-4" />
                  <span>Enter Virtual Classroom</span>
                </button>
                <a
                  href="#download-slides"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Operating Systems Masterclass Lecture Slides (PDF) downloaded successfully!');
                  }}
                  className="px-5 py-2.5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Download Handouts (.pdf)</span>
                </a>
              </div>
            </div>
          </div>

          {/* Upcoming Masterclasses Schedule */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Upcoming Live Masterclasses</h3>
                <p className="text-xs text-slate-500">
                  Interactive weekly cohort sessions scheduled across technical tracks
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500">All Included with Enrollment</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  title: 'DSA: Tree Traversals, Trie & Graph Shortest Paths',
                  instructor: 'Rajesh Sharma',
                  role: 'Lead Algorithmic Instructor',
                  date: 'Tomorrow, 7:30 PM IST',
                  track: 'Data Structures & Algorithms',
                  registered: 180,
                  level: 'Intermediate',
                },
                {
                  title: 'Full-Stack MERN: Real-Time WebSockets & React 19',
                  instructor: 'Ananya Iyer',
                  role: 'Senior Technical Trainer',
                  date: 'Nov 4, 2026 • 7:00 PM IST',
                  track: 'Full-Stack MERN',
                  registered: 215,
                  level: 'Advanced',
                },
                {
                  title: 'System Design: Distributed Event Streaming with Kafka',
                  instructor: 'Shekanna H',
                  role: 'Chief Platform Architect',
                  date: 'Nov 6, 2026 • 8:00 PM IST',
                  track: 'System Design (SD)',
                  registered: 290,
                  level: 'Advanced',
                },
                {
                  title: 'Generative AI: Building Multi-Agent Systems with Gemini 2.5',
                  instructor: 'Shekanna H',
                  role: 'Chief Platform Architect',
                  date: 'Nov 8, 2026 • 7:30 PM IST',
                  track: 'Generative AI & LLM',
                  registered: 340,
                  level: 'Cutting-Edge',
                },
                {
                  title: 'Linux System Administration: Automated Shell Scripting',
                  instructor: 'Rajesh Sharma',
                  role: 'Lead Linux Faculty',
                  date: 'Nov 10, 2026 • 7:00 PM IST',
                  track: 'Linux Administration',
                  registered: 165,
                  level: 'Intermediate',
                },
                {
                  title: 'Data Analytics: Advanced SQL Window Functions & Power BI',
                  instructor: 'Ananya Iyer',
                  role: 'Data Engineering Lead',
                  date: 'Nov 12, 2026 • 7:30 PM IST',
                  track: 'Data Analytics',
                  registered: 195,
                  level: 'Intermediate',
                },
              ].map((webinar, idx) => (
                <div
                  key={idx}
                  className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4 hover:border-blue-300 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700">
                        {webinar.track}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 font-semibold">
                        {webinar.date}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                      {webinar.title}
                    </h4>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                      <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-[10px]">
                        {webinar.instructor.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-[11px]">{webinar.instructor}</p>
                        <p className="text-[10px] text-slate-400">{webinar.role}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
                    <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-blue-500" />
                      {webinar.registered} registered
                    </span>

                    <button
                      onClick={() =>
                        alert(
                          `You are registered for "${webinar.title}" on ${webinar.date}. You will receive a notification and calendar invite!`
                        )
                      }
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
                    >
                      RSVP Free
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal: View Verifiable Certificate */}
      {selectedCert && (
        <CertificateModal
          isOpen={!!selectedCert}
          onClose={() => setSelectedCert(null)}
          certificate={selectedCert}
        />
      )}

      {/* Modal: Submit New Capstone Project */}
      {submitModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 border border-slate-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Submit Industrial Capstone</h3>
                <p className="text-xs text-slate-500">Submit your GitHub repo for mentor review</p>
              </div>
              <button
                onClick={() => setSubmitModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProjectSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Capstone Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={newProject.projectTitle}
                  onChange={(e) => setNewProject({ ...newProject, projectTitle: e.target.value })}
                  placeholder="e.g. Distributed Rate Limiter & Monitoring Dashboard"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Associated Course
                </label>
                <select
                  value={newProject.courseTitle}
                  onChange={(e) => setNewProject({ ...newProject, courseTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  GitHub Repository URL *
                </label>
                <div className="relative">
                  <GitBranch className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="url"
                    required
                    value={newProject.githubUrl}
                    onChange={(e) => setNewProject({ ...newProject, githubUrl: e.target.value })}
                    placeholder="https://github.com/username/project-repo"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Live Production URL (Optional)
                </label>
                <div className="relative">
                  <ExternalLink className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="url"
                    value={newProject.liveDemoUrl}
                    onChange={(e) => setNewProject({ ...newProject, liveDemoUrl: e.target.value })}
                    placeholder="https://my-capstone.vercel.app"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit for Review</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Interactive Exam Hall Modal */}
      <ExamPortalModal
        isOpen={Boolean(activeExamForModal)}
        onClose={() => setActiveExamForModal(null)}
        exam={activeExamForModal}
        learnerName={studentDisplayName}
        onExamPassed={handleExamPassed}
      />

      {/* Interactive AI Mock Interview Studio Modal */}
      <MockInterviewModal
        isOpen={Boolean(activeInterviewForModal)}
        onClose={() => setActiveInterviewForModal(null)}
        interview={activeInterviewForModal}
        learnerName={studentDisplayName}
      />

      {/* Live Webinar Virtual Classroom Modal */}
      {activeWebinarModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Classroom Header */}
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-rose-500 animate-ping"></div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                    <span>{activeWebinarModal.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      LIVE
                    </span>
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                    <span>Instructor: <strong className="text-white">Shekanna H</strong></span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Users className="w-3.5 h-3.5" /> 248 Engineers
                    </span>
                    <span>•</span>
                    <span className="font-mono text-amber-300">Elapsed: 00:38:22</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setActiveWebinarModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-colors"
              >
                Leave Classroom
              </button>
            </div>

            {/* Classroom Body (Left: Video Stream & Screen share, Right: Live Chat) */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
              {/* Left Screen Share Stream */}
              <div className="flex-1 bg-black p-4 flex flex-col justify-between relative overflow-hidden">
                {/* Simulated 4K Live Presentation Screen */}
                <div className="w-full h-full rounded-2xl bg-slate-950 border border-slate-800/80 p-5 flex flex-col justify-between relative">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                      <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                      <span className="ml-2 font-mono text-xs text-slate-400">
                        os_kernel_paging.c — Shekanna H's Presentation Terminal
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300">
                      1080p 60fps UltraHD
                    </span>
                  </div>

                  <div className="my-auto font-mono text-xs text-slate-300 space-y-2 overflow-x-auto py-4">
                    <p className="text-slate-500">// OS Kernel Page Replacement & Peterson's Algorithm Implementation</p>
                    <p><span className="text-purple-400">#include</span> <span className="text-emerald-400">&lt;linux/mm.h&gt;</span></p>
                    <p><span className="text-purple-400">#include</span> <span className="text-emerald-400">&lt;pthread.h&gt;</span></p>
                    <p className="text-blue-400">void <span className="text-amber-300">handle_page_fault</span>(<span className="text-cyan-300">unsigned long</span> address) &#123;</p>
                    <p className="pl-4 text-slate-300">struct page *page = alloc_page(GFP_KERNEL);</p>
                    <p className="pl-4 text-slate-300">update_tlb_cache(address, page);</p>
                    <p className="pl-4 text-emerald-400">// Invalidate TLB entry on concurrent context switch</p>
                    <p className="pl-4 text-slate-300">atomic_fetch_add(&page_fault_counter, 1);</p>
                    <p className="text-blue-400">&#125;</p>
                  </div>

                  {/* Speaker Picture-in-Picture Box */}
                  <div className="absolute right-6 bottom-6 w-44 h-32 rounded-2xl bg-slate-900 border-2 border-emerald-500 shadow-xl overflow-hidden flex flex-col justify-between p-2">
                    <img
                      src="/assets/developer-shekanna.jpg"
                      alt="Shekanna H Speaking"
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200';
                      }}
                    />
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-600 text-white">
                        HOST
                      </span>
                      <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                    </div>
                    <div className="relative z-10 bg-slate-950/80 backdrop-blur-xs rounded px-1.5 py-0.5">
                      <p className="text-[10px] font-bold text-white leading-tight">Shekanna H</p>
                      <p className="text-[8px] text-emerald-400">Speaking (Mic Active)</p>
                    </div>
                  </div>
                </div>

                {/* Stream Controls */}
                <div className="pt-3 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-200 font-bold text-[11px]">
                      Audio: HD Stereo
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-200 font-bold text-[11px]">
                      Latency: 12ms
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => alert('Lecture slides PDF downloaded successfully!')}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Handouts (.pdf)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Live Chat & Q&A Panel */}
              <div className="w-full lg:w-80 bg-slate-950 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col justify-between">
                <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-400" />
                    <h4 className="text-xs font-bold text-white">Live Classroom Q&A ({webinarChatMessages.length})</h4>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-bold">248 Online</span>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs">
                  {webinarChatMessages.map((msg, mIdx) => (
                    <div
                      key={mIdx}
                      className={`p-3 rounded-2xl ${
                        msg.isInstructor
                          ? 'bg-purple-950/40 border border-purple-800/60'
                          : msg.sender.includes('Shekanna') && !msg.isInstructor
                          ? 'bg-blue-950/40 border border-blue-800/60'
                          : 'bg-slate-900 border border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`font-bold text-[11px] ${
                            msg.isInstructor
                              ? 'text-purple-300'
                              : msg.sender.includes('Shekanna') && !msg.isInstructor
                              ? 'text-blue-300'
                              : 'text-slate-200'
                          }`}
                        >
                          {msg.sender}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">{msg.time}</span>
                      </div>
                      <p className="text-slate-300 text-xs leading-relaxed">{msg.text}</p>
                    </div>
                  ))}
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSendWebinarChat} className="p-3 border-t border-slate-800 flex items-center gap-2">
                  <input
                    type="text"
                    value={newChatInput}
                    onChange={(e) => setNewChatInput(e.target.value)}
                    placeholder="Ask Shekanna H a live question..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Streak Badges & LinkedIn-Style Daily Tech Puzzles Modal */}
      <StreakBadgesModal
        isOpen={streakModalOpen}
        onClose={() => setStreakModalOpen(false)}
        currentStreak={streakDays}
        onStreakUpdate={(days) => {
          setStreakDays(days);
          try {
            localStorage.setItem('sheks_lms_streak_days', days.toString());
          } catch {}
        }}
      />
    </div>
  );
};
