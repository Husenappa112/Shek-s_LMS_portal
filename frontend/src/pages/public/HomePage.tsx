import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DEVELOPER_INFO } from '../../data/mockData';
import {
  Sparkles,
  ArrowRight,
  Calendar,
  Clock,
  GitBranch,
  Phone,
  Mail,
  Video,
  GraduationCap,
  Users,
  Play,
  Briefcase,
  CheckCircle2,
  Star,
  Shield,
  Zap,
  Layers,
  Award,
  ChevronRight,
  TrendingUp,
  Flame,
  BrainCircuit,
  Check,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { courses, setActiveNavTab, enrollInCourse } = useApp();

  // YouTube Demo Video Selector (First 2 courses + bonus 3rd)
  const demoCourses = courses.filter((c) => c.youtubeDemoId);
  const [activeDemoCourseId, setActiveDemoCourseId] = useState<string>(
    demoCourses[0]?.id || 'course-aws-devops'
  );

  const selectedDemoCourse = demoCourses.find((c) => c.id === activeDemoCourseId) || demoCourses[0];

  // TalentLMS-style "Training built for every audience" tab switcher
  const [activeAudienceTab, setActiveAudienceTab] = useState<
    'onboarding' | 'compliance' | 'upskilling' | 'college' | 'partner'
  >('upskilling');

  // TalentLibrary filter category
  const [courseFilter, setCourseFilter] = useState<string>('ALL');

  // TalentLMS Pricing billing toggle
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');

  // Interactive TalentCraft AI sandbox prompt
  const [aiPrompt, setAiPrompt] = useState<string>('Kubernetes Microservices & GitOps');
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [aiGeneratedPreview, setAiGeneratedPreview] = useState<{
    title: string;
    modulesCount: number;
    lessons: string[];
    quizQuestion: string;
  } | null>(null);

  const handleSimulateTalentCraft = () => {
    setIsAiGenerating(true);
    setTimeout(() => {
      setAiGeneratedPreview({
        title: aiPrompt || 'Cloud Native Infrastructure & CI/CD',
        modulesCount: 4,
        lessons: [
          'Module 1: Architecture Overview & Container Lifecycle',
          'Module 2: High Availability Cluster Setup & Ingress Routing',
          'Module 3: GitOps Automated Deployments with ArgoCD',
          'Module 4: Zero-Trust Network Policies & Secret Management',
        ],
        quizQuestion: 'Which controller ensures that a specified number of pod replicas are running at any given time?',
      });
      setIsAiGenerating(false);
    }, 600);
  };

  // Collaborating partner companies & enterprise trust
  const partnerCompanies = [
    { name: 'Tata Consultancy Services (TCS)', category: 'IT Services & Consulting', logo: '🏢' },
    { name: 'Infosys Limited', category: 'Enterprise Digital Services', logo: '🌐' },
    { name: 'Wipro Technologies', category: 'Cloud & AI Infrastructure', logo: '⚡' },
    { name: 'Accenture', category: 'Technology Consulting', logo: '💼' },
    { name: 'CloudScale Technologies', category: 'High-Scale Cloud Platform', logo: '☁️' },
    { name: 'Cognizant', category: 'Digital Engineering', logo: '🚀' },
    { name: 'Capgemini', category: 'Enterprise Cloud Solutions', logo: '🔷' },
    { name: 'Deliveroo & eBay Partners', category: 'Global Tech Platforms', logo: '📦' },
  ];

  // Filtered courses
  const filteredCourses = courseFilter === 'ALL'
    ? courses
    : courses.filter((c) => c.category.toUpperCase().includes(courseFilter) || c.level.toUpperCase().includes(courseFilter));

  return (
    <div className="space-y-20 py-4 max-w-7xl mx-auto">
      {/* 1. TOP TALENTLMS ANNOUNCEMENT BAR */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white px-4 py-2.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs border border-blue-800 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950 uppercase tracking-wider">
            Ranked #1
          </span>
          <span className="text-slate-200">
            <strong>The #1 Cloud LMS Software for Online Learning</strong> — Rated 4.7/5 on G2 &amp; Capterra
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="text-amber-300 font-mono hidden sm:inline">{DEVELOPER_INFO.website}</span>
          <button
            onClick={() => setActiveNavTab('portal')}
            className="text-white hover:text-amber-300 underline font-bold transition-colors"
          >
            Learner Login →
          </button>
        </div>
      </div>

      {/* 2. HERO SECTION - TALENTLMS SIGNATURE DESIGN */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white p-8 sm:p-14 border border-slate-800 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          {/* TalentLMS Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/30 shadow-inner">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Fueling growth with the #1 LMS • Built by <strong>{DEVELOPER_INFO.name}</strong></span>
          </div>

          {/* TalentLMS Iconic Headline */}
          <h1 className="text-3xl sm:text-6xl font-black tracking-tight leading-tight sm:leading-none text-white">
            Intelligent by design.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-amber-300">
              Simple by nature.
            </span>{' '}
            Powerful at scale.
          </h1>

          {/* Subheading */}
          <p className="text-sm sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
            The cloud LMS built for training success. Designed to make learning feel effortless for everyone. Create courses in minutes with <strong>TalentCraft™ AI</strong>, track real skill progress with live streaks, and master real-world projects — all courses subsidized <strong>strictly below ₹800</strong>.
          </p>

          {/* CTA Group */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setActiveNavTab('register')}
              className="flex items-center gap-2 px-8 py-4 rounded-2xl text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-600/30 transition-all hover:scale-105"
            >
              <span>Start for free (&lt; ₹800)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                const demoEl = document.getElementById('demo-classes-section');
                demoEl?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center gap-2 px-6 py-4 rounded-2xl text-sm font-semibold bg-slate-800/90 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
            >
              <Play className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>Take a Product Tour</span>
            </button>

            <button
              onClick={() => setActiveNavTab('portal')}
              className="px-6 py-4 rounded-2xl text-sm font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 transition-colors"
            >
              Learner Sign In →
            </button>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Free forever tier available</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Setup in under 2 minutes</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Direct Mentorship: {DEVELOPER_INFO.phone}</span>
            </span>
          </div>

          {/* TALENTLMS INTERACTIVE LMS UI DASHBOARD PREVIEW */}
          <div className="mt-12 text-left bg-slate-900/95 border border-slate-750 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md">
            {/* Top LMS Window Bar */}
            <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-[11px] font-mono text-slate-400 ml-3">
                  https://{DEVELOPER_INFO.website}/portal/learner
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  LIVE SESSION
                </span>
                <span className="text-xs text-slate-300 font-semibold hidden sm:inline">
                  {DEVELOPER_INFO.name} ({DEVELOPER_INFO.gender}) • Super Admin
                </span>
              </div>
            </div>

            {/* Dashboard Inner Canvas */}
            <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900">
              {/* Left Mini Sidebar */}
              <div className="lg:col-span-3 space-y-2 border-r border-slate-800/80 pr-4 hidden lg:block text-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Navigation</p>
                <div className="p-2 rounded-xl bg-blue-600/20 text-blue-300 font-bold flex items-center gap-2 border border-blue-500/30">
                  <GraduationCap className="w-4 h-4" />
                  <span>My Courses</span>
                </div>
                <div className="p-2 rounded-xl text-slate-400 hover:text-slate-200 flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  <span>TalentLibrary™</span>
                </div>
                <div className="p-2 rounded-xl text-slate-400 hover:text-slate-200 flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  <span>Exams &amp; Quizzes</span>
                </div>
                <div className="p-2 rounded-xl text-slate-400 hover:text-slate-200 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>AI Mock Interviews</span>
                </div>
                <div className="p-2 rounded-xl text-slate-400 hover:text-slate-200 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Study Streak (14 Days)</span>
                </div>
              </div>

              {/* Main Course Progress Area */}
              <div className="lg:col-span-9 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                      Currently Active Track
                    </span>
                    <h3 className="text-base font-bold text-white mt-0.5">
                      AWS Certified Solutions Architect &amp; DevOps Engineering
                    </h3>
                    <p className="text-xs text-slate-400">
                      Next Up: <strong>Lesson 4.2 — Terraform Multi-Tier VPC Peering</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => enrollInCourse('course-aws-devops')}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shrink-0 self-start sm:self-auto transition-colors"
                  >
                    Resume Course →
                  </button>
                </div>

                {/* Progress Bar & Gamification Chips */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Course Syllabus Progress</span>
                    <span className="font-bold text-emerald-400">78% Completed</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full w-[78%]" />
                  </div>
                </div>

                {/* Quick Widget Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
                      <Flame className="w-4 h-4" />
                      <span>14 Days</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Continuous Streak</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="flex items-center gap-1.5 text-blue-400 text-xs font-bold">
                      <Zap className="w-4 h-4" />
                      <span>420 XP</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Knowledge Points</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
                      <Award className="w-4 h-4" />
                      <span>Exam Ready</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Score &ge; 75% for Cert</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="flex items-center gap-1.5 text-purple-400 text-xs font-bold">
                      <Briefcase className="w-4 h-4" />
                      <span>₹699</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Fee Subsidized</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SOCIAL PROOF & CUSTOMER MARQUEE */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Trusted by 70,000+ teams and high-growth technology leaders
          </p>
          <div className="flex items-center justify-center gap-1 text-amber-400 pt-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-amber-400" />
            ))}
            <span className="text-xs font-bold text-slate-800 ml-1.5">
              4.7 / 5 on G2 &amp; Capterra (Spring 2026 Leader)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {partnerCompanies.map((comp) => (
            <div
              key={comp.name}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all text-center space-y-1 group"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform inline-block">
                {comp.logo}
              </span>
              <p className="text-xs font-bold text-slate-900 leading-tight">{comp.name}</p>
              <p className="text-[10px] text-slate-500">{comp.category}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. TALENTLMS 4 CORE PILLARS */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
            Why Teams Choose SHEK'sLMS
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            The platform built for learning that drives real growth
          </h2>
          <p className="text-sm text-slate-500">
            Everything you need to create, deliver, manage, and scale high-impact training with zero complexity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Pillar 1 */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Simple to start.<br />Live 2x faster.
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Skip long onboarding cycles. Intuitive navigation and pre-configured workflows get your learners up and running in minutes, not months.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center gap-1 text-xs font-bold text-blue-600">
              <span>Ready out of the box</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-emerald-400 hover:shadow-lg transition-all space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Scales as you grow.<br />Stays easy to use.
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Whether you train 10 students or 50,000 corporate staff. Multi-branch portals, role isolation, and automated reporting grow effortlessly with you.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center gap-1 text-xs font-bold text-emerald-600">
              <span>Multi-tenant scale</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-purple-400 hover:shadow-lg transition-all space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-black">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Built-in intelligence.<br />Bigger training impact.
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Meet <strong>TalentCraft™ AI</strong>. Generate complete courses, quiz questions, and summaries with Google Gemini. Deliver real-time answers with AI tutors.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center gap-1 text-xs font-bold text-purple-600">
              <span>TalentCraft AI inside</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* Pillar 4 */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-amber-400 hover:shadow-lg transition-all space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Growth champions.<br />Direct Founder support.
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Backed by human engineering support led by founder <strong>Shekanna H (+91 7022615394)</strong>. Personalized mentorship and direct guidance at every stage.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center gap-1 text-xs font-bold text-amber-600">
              <span>Call: {DEVELOPER_INFO.phone}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE AUDIENCE SWITCHER - "TRAINING BUILT FOR EVERY AUDIENCE" */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-slate-800 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">
            TalentLMS Solutions
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            Training built for every audience
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Tailor the exact learning experience for employees, university students, compliance teams, or external partners.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center justify-center gap-2 flex-wrap pb-2">
          {[
            { id: 'upskilling', label: 'Technical Upskilling' },
            { id: 'onboarding', label: 'Employee Onboarding' },
            { id: 'compliance', label: 'Compliance & Security' },
            { id: 'college', label: 'College Value-Added' },
            { id: 'partner', label: 'Partner Training' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveAudienceTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeAudienceTab === tab.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content Display Card */}
        <div className="bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            {activeAudienceTab === 'upskilling' && (
              <>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Cloud, Full-Stack, AI &amp; DevOps
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  Technical Upskilling with Real-World Industrial Projects
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Fast-track engineering readiness. Hands-on coding labs in AWS Cloud Architecture, React 19, Python Data Analytics, and Java microservices. Every participant builds, tests, and defends a production-grade Capstone project.
                </p>
                <div className="space-y-2 text-xs text-slate-300 pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Real GitHub repository commits &amp; CI/CD pipeline deployment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Company-mapped mock technical interview studio</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>All courses specially subsidized strictly below ₹800</span>
                  </div>
                </div>
              </>
            )}

            {activeAudienceTab === 'onboarding' && (
              <>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Ramp Up New Hires 2x Faster
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  Automated Employee Onboarding &amp; Welcome Pathways
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Turn day one into day won. Automate welcome journeys, company culture immersion, developer environment setups, and role-based training milestones with zero manual overhead.
                </p>
                <div className="space-y-2 text-xs text-slate-300 pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Automated rule-based assignment on user registration</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Track 30-60-90 day readiness metrics and quiz scores</span>
                  </div>
                </div>
              </>
            )}

            {activeAudienceTab === 'compliance' && (
              <>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Audit-Ready Security &amp; Policy Training
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  Effortless Compliance &amp; Proctored Certifications
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Ensure 100% audit readiness. Automated recurring certifications for Cybersecurity, POSH, GDPR, and ISO standards with built-in proctored exam halls and tamper-evident digital certificates.
                </p>
                <div className="space-y-2 text-xs text-slate-300 pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Proctored online examination hall with live countdown timers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Automatic certificate generation upon scoring &ge; 75%</span>
                  </div>
                </div>
              </>
            )}

            {activeAudienceTab === 'college' && (
              <>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  Engineering Colleges &amp; Universities
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  College Value-Added Programs &amp; Campus Placements
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Semester-integrated technical curriculum for engineering institutions. Equip students with job-ready fullstack, cloud, and AI competencies with verifiable institutional certificates.
                </p>
                <div className="space-y-2 text-xs text-slate-300 pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Custom institutional dashboards and batch tracking for faculties</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Free YouTube demo classes &amp; hands-on capstone projects</span>
                  </div>
                </div>
              </>
            )}

            {activeAudienceTab === 'partner' && (
              <>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                  External Channels &amp; Client Enablement
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  Customer &amp; Partner Portal Training
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Train external distributors, franchise operators, and customers with custom branded portals. Ensure consistent product knowledge, decrease support tickets, and boost adoption.
                </p>
                <div className="space-y-2 text-xs text-slate-300 pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Multi-branch isolation and custom domain URLs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Self-registration links with automated enrollment</span>
                  </div>
                </div>
              </>
            )}

            <div className="pt-2">
              <button
                onClick={() => setActiveNavTab('register')}
                className="px-6 py-3 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-md transition-colors"
              >
                Get Started with this Solution →
              </button>
            </div>
          </div>

          {/* Right Visual Card */}
          <div className="lg:col-span-5 bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-white">Solution Key Performance</span>
              <span className="text-[10px] text-emerald-400 font-mono">94.8% Success Rate</span>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">Time to Productivity</span>
                <span className="font-bold text-white font-mono">2x Faster</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">Course Completion Rate</span>
                <span className="font-bold text-emerald-400 font-mono">91.4%</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">Total Enrolled Learners</span>
                <span className="font-bold text-blue-400 font-mono">18,500+</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. TALENTCRAFT™ AI COURSE CREATOR SPOTLIGHT */}
      <section className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white rounded-3xl p-8 sm:p-12 border border-indigo-800/50 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/30">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>TalentCraft™ AI Intelligence</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Create Complete Courses in Minutes with AI
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Type any topic or upload documentation. TalentCraft AI structures comprehensive learning objectives, modular lessons, and multiple-choice quizzes automatically.
            </p>
          </div>

          <div className="text-right shrink-0">
            <span className="text-xs font-mono text-purple-300 bg-purple-900/40 px-3 py-1 rounded-full border border-purple-700/50">
              Powered by Google Gemini 3.8 Flash
            </span>
          </div>
        </div>

        {/* Interactive Prompt Box */}
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
          <label className="text-xs font-bold text-slate-300 block">
            Try TalentCraft AI Live Demo:
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. AWS Cloud Security & Zero Trust Architecture"
              className="flex-1 bg-slate-900 border border-slate-750 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
            <button
              onClick={handleSimulateTalentCraft}
              disabled={isAiGenerating}
              className="px-6 py-3 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 shrink-0 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isAiGenerating ? 'Generating Curriculum...' : 'Generate with TalentCraft AI'}</span>
            </button>
          </div>

          {/* Quick Pill Suggestions */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Popular Prompts:</span>
            {[
              'React 19 & Next.js Full-Stack Architecture',
              'Python for Data Science & Predictive AI',
              'Kubernetes Microservices & GitOps',
              'OWASP Top 10 Enterprise Defense',
            ].map((promptText) => (
              <button
                key={promptText}
                onClick={() => setAiPrompt(promptText)}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
              >
                {promptText}
              </button>
            ))}
          </div>

          {/* Generated Result Preview Box */}
          {aiGeneratedPreview && (
            <div className="mt-4 p-5 rounded-xl bg-slate-900 border border-purple-500/40 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Generated Course: "{aiGeneratedPreview.title}"
                </span>
                <span className="text-[10px] bg-purple-950 px-2 py-0.5 rounded text-purple-300 font-mono">
                  {aiGeneratedPreview.modulesCount} Modules • Ready to Deploy
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                {aiGeneratedPreview.lessons.map((lesson, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    {lesson}
                  </div>
                ))}
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  Generated Quiz Question:
                </span>
                <p className="text-slate-200">{aiGeneratedPreview.quizQuestion}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. TALENTLIBRARY™ COURSE SHOWCASE - ALL PRICED UNDER ₹800 */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
              TalentLibrary™ Course Catalog
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
              All Courses Offered with Complete Syllabuses
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Every course is subsidized <strong>strictly below ₹800</strong> and includes live instruction, proctored exams, and capstone projects.
            </p>
          </div>

          <button
            onClick={() => setActiveNavTab('courses')}
            className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 self-start md:self-auto"
          >
            <span>View All Syllabuses Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {['ALL', 'CLOUD', 'WEB', 'DATA', 'SECURITY', 'QA'].map((category) => (
            <button
              key={category}
              onClick={() => setCourseFilter(category)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                courseFilter === category
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {category === 'ALL' ? 'All Tracks (< ₹800)' : category}
            </button>
          ))}
        </div>

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Thumbnail & Badges */}
                <div className="relative h-44 overflow-hidden bg-slate-100">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-black bg-emerald-600 text-white shadow-md">
                    Fee: {course.price}
                  </div>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 text-white backdrop-blur-md">
                    {course.level}
                  </span>
                </div>

                <div className="p-5 space-y-3">
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wide">
                    {course.category}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{course.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>

                  {/* Trainer & Schedule */}
                  <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <img
                        src={course.trainer.avatarUrl}
                        alt={course.trainer.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="font-semibold text-slate-800">{course.trainer.name}</span>
                      <span className="text-[10px] text-slate-400">({course.trainer.company})</span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                      <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>Starts: <strong>{course.batchStartDate}</strong></span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{course.scheduleTiming}</span>
                    </div>
                  </div>

                  {/* Industrial Capstone Project */}
                  <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/60 text-xs">
                    <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1">
                      <GitBranch className="w-3 h-3 text-emerald-600" />
                      Industrial Capstone Project:
                    </p>
                    <p className="font-semibold text-emerald-950 text-[11px] truncate mt-0.5">
                      {course.capstoneProject.title}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setActiveNavTab('register')}
                  className="py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
                >
                  Register Now
                </button>
                <button
                  onClick={() => enrollInCourse(course.id)}
                  className="py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  View Syllabus
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. FREE YOUTUBE DEMO CLASSES SECTION - Embedded Interactive Player */}
      <section id="demo-classes-section" className="bg-slate-950 text-white rounded-3xl p-6 sm:p-12 border border-slate-800 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-2">
              <Video className="w-3.5 h-3.5" />
              <span>Free YouTube Demo Masterclasses</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Watch Course Demo Classes Before Enrolling
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              Experience the teaching depth, live coding walkthroughs, and practical industry architecture firsthand from our lead trainers.
            </p>
          </div>

          <button
            onClick={() => setActiveNavTab('register')}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shrink-0 self-start md:self-auto"
          >
            Register for Batch (&lt; ₹800)
          </button>
        </div>

        {/* Demo Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {demoCourses.map((c, idx) => (
            <button
              key={c.id}
              onClick={() => setActiveDemoCourseId(c.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeDemoCourseId === c.id
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Demo {idx + 1}: {c.title.split('(')[0]}</span>
              <span className="text-[10px] bg-black/30 px-2 py-0.5 rounded-md font-mono">{c.price}</span>
            </button>
          ))}
        </div>

        {/* Embedded YouTube Video Player */}
        {selectedDemoCourse && selectedDemoCourse.youtubeDemoId && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-black rounded-2xl overflow-hidden border border-slate-800 shadow-2xl aspect-video relative">
              <iframe
                src={`https://www.youtube.com/embed/${selectedDemoCourse.youtubeDemoId}?rel=0`}
                title={selectedDemoCourse.youtubeDemoTitle || selectedDemoCourse.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            <div className="lg:col-span-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div>
                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                  Currently Playing Demo
                </span>
                <h3 className="text-base font-bold text-white mt-1 leading-snug">
                  {selectedDemoCourse.youtubeDemoTitle || selectedDemoCourse.title}
                </h3>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Course Fee:</span>
                  <span className="text-emerald-400 font-bold font-mono">{selectedDemoCourse.price} (Subsidized)</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Lead Trainer:</span>
                  <span className="font-semibold text-white">{selectedDemoCourse.trainer.name}</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Batch Starts:</span>
                  <span className="font-semibold text-white">{selectedDemoCourse.batchStartDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Timing:</span>
                  <span className="font-semibold text-white">{selectedDemoCourse.scheduleTiming}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                <p className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5" />
                  Industrial Project Included:
                </p>
                <p className="text-slate-200 text-xs font-semibold mt-1">
                  {selectedDemoCourse.capstoneProject.title}
                </p>
              </div>

              <button
                onClick={() => setActiveNavTab('register')}
                className="w-full py-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>Enroll in this Course ({selectedDemoCourse.price})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 9. TALENTLMS TRANSPARENT PRICING PLANS */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
            TalentLMS Pricing &amp; Plans
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Transparent plans for teams of every size
          </h2>
          <p className="text-sm text-slate-500">
            Start free, upgrade as you grow. All course enrollments guaranteed below ₹800.
          </p>

          {/* Billing Switcher */}
          <div className="pt-4 flex items-center justify-center gap-3 text-xs font-semibold">
            <span className={billingPeriod === 'monthly' ? 'text-slate-900 font-bold' : 'text-slate-500'}>
              Billed Monthly
            </span>
            <button
              onClick={() => setBillingPeriod(billingPeriod === 'monthly' ? 'annual' : 'monthly')}
              className="w-12 h-6 bg-blue-600 rounded-full p-0.5 flex items-center transition-colors relative"
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                  billingPeriod === 'annual' ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
            <span className={billingPeriod === 'annual' ? 'text-slate-900 font-bold' : 'text-slate-500'}>
              Billed Annually <span className="text-emerald-600 font-bold">(Save 20%)</span>
            </span>
          </div>
        </div>

        {/* 4-Tier Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Plan 1: Free */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Free Tier</h3>
                <p className="text-xs text-slate-500 mt-1">For small teams testing online training</p>
              </div>
              <div>
                <span className="text-3xl font-black text-slate-900">$0</span>
                <span className="text-xs text-slate-500"> / forever</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Up to 5 active users</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>1 full course with syllabus</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Free YouTube demo masterclasses</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Standard community support</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => setActiveNavTab('register')}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
            >
              Get Started Free
            </button>
          </div>

          {/* Plan 2: Starter */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Starter</h3>
                <p className="text-xs text-slate-500 mt-1">For growing teams and colleges</p>
              </div>
              <div>
                <span className="text-3xl font-black text-slate-900">
                  {billingPeriod === 'annual' ? '₹399' : '₹499'}
                </span>
                <span className="text-xs text-slate-500"> / month</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Up to 40 active users</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>All subsidized tracks (&lt; ₹800)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>12-week study streak heatmap</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Proctored online examination hall</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => setActiveNavTab('register')}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors"
            >
              Choose Starter
            </button>
          </div>

          {/* Plan 3: Plus (Most Popular) */}
          <div className="bg-gradient-to-b from-blue-900 via-indigo-900 to-slate-950 text-white rounded-3xl p-6 border-2 border-blue-400 shadow-xl flex flex-col justify-between space-y-6 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 shadow-md">
              Most Popular
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Plus</h3>
                <p className="text-xs text-blue-200 mt-1">For enterprises seeking AI-powered scale</p>
              </div>
              <div>
                <span className="text-3xl font-black text-white">
                  {billingPeriod === 'annual' ? '₹559' : '₹699'}
                </span>
                <span className="text-xs text-blue-200"> / month</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-200 pt-2 border-t border-blue-800/80">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Up to 100 active users</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-300 shrink-0" />
                  <span><strong>TalentCraft™ AI</strong> course creator</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>AI Mock Interview Studio</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Custom branded certificates</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => setActiveNavTab('register')}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors shadow-md"
            >
              Start Plus Trial
            </button>
          </div>

          {/* Plan 4: Enterprise */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Enterprise</h3>
                <p className="text-xs text-slate-500 mt-1">Unlimited scale with dedicated architect</p>
              </div>
              <div>
                <span className="text-3xl font-black text-slate-900">
                  {billingPeriod === 'annual' ? '₹649' : '₹799'}
                </span>
                <span className="text-xs text-slate-500"> / month</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Unlimited active learners</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Custom domain ({DEVELOPER_INFO.website})</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Direct WhatsApp hotline with Shekanna H</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Full database backup &amp; SLA guarantee</span>
                </li>
              </ul>
            </div>
            <a
              href={`tel:${DEVELOPER_INFO.phone}`}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors text-center block"
            >
              Contact Architect ({DEVELOPER_INFO.phone})
            </a>
          </div>
        </div>
      </section>

      {/* 10. WHAT A COMPLETE LMS REALLY CONTAINS - ENTERPRISE CAPABILITIES GRID */}
      <section className="bg-slate-950 text-white rounded-3xl p-8 sm:p-12 border border-slate-800 space-y-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">
            Complete LMS Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Everything an Enterprise LMS Truly Requires
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
            SHEK'sLMS combines modern pedagogy with production software standards, giving students and enterprises an all-in-one unified learning ecosystem.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-black">
              <Award className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Proctored Examination Hall</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Timed online assessments with question palettes, instant auto-grading, answer rationale, and auto-certification upon scoring &ge; 75%.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center font-black">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">AI Technical Mock Interviews</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Interactive interview studio tailored to TCS, Infosys, and CloudScale hiring standards with instant rubric scoring out of 10.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center font-black">
              <Flame className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">12-Week Study Streak Matrix</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              GitHub-style 84-day contribution heatmap tracking daily study habits, lesson completions, and earned XP gamification.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center font-black">
              <Shield className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Verifiable Cryptographic Certificates</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tamper-evident completion certificates featuring official gold seals, QR verification codes, and Founder Shekanna H's signature.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600/20 text-rose-400 flex items-center justify-center font-black">
              <Video className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Dual Video Player Experience</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Seamlessly toggle between free YouTube masterclass demos and self-paced MP4 technical labs inside every course.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600/20 text-sky-400 flex items-center justify-center font-black">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">24/7 AI Learning Assistant &amp; Bot</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Real-time Google Gemini AI chatbot answering curriculum questions, admission queries, and citing exact syllabus chapters.
            </p>
          </div>
        </div>
      </section>

      {/* 11. DEVELOPER & SUPER ADMIN SPOTLIGHT - SHEKANNA H (MALE) */}
      <section className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
        <div className="space-y-3 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
              Founder &amp; Chief Architect
            </span>
            <span className="text-[11px] font-mono text-slate-300">
              {DEVELOPER_INFO.website}
            </span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Designed &amp; Architected by {DEVELOPER_INFO.name} ({DEVELOPER_INFO.gender})
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            SHEK'sLMS was designed and engineered by {DEVELOPER_INFO.name} from Bengaluru, Karnataka. Built with high-scale multi-tenant data isolation, React 19, TypeScript, Express, SQLite/PostgreSQL Prisma ORM, and integrated Google Gemini AI intelligence.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300 pt-2">
            <span className="flex items-center gap-1.5 text-amber-300">
              <Phone className="w-4 h-4 text-amber-400" />
              <span>Direct Call / WhatsApp: <strong>{DEVELOPER_INFO.phone}</strong></span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <Mail className="w-4 h-4 text-amber-400" />
              <span>{DEVELOPER_INFO.email}</span>
            </span>
          </div>
        </div>

        <div className="bg-slate-800/90 p-6 rounded-2xl border border-slate-700/80 shadow-2xl text-center shrink-0 w-full sm:w-72">
          <div className="w-28 h-36 mx-auto rounded-2xl overflow-hidden ring-4 ring-amber-400/40 mb-3 shadow-lg bg-black">
            <img
              src={DEVELOPER_INFO.avatarUrl}
              alt={DEVELOPER_INFO.name}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <h4 className="font-bold text-white text-base">{DEVELOPER_INFO.name}</h4>
          <p className="text-xs text-amber-400 font-medium">{DEVELOPER_INFO.title}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{DEVELOPER_INFO.location}</p>
          <p className="text-[11px] font-mono text-blue-400 mt-1">{DEVELOPER_INFO.website}</p>
          <div className="mt-4 pt-3 border-t border-slate-700/60">
            <a
              href={`tel:${DEVELOPER_INFO.phone}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors w-full justify-center shadow-md shadow-amber-500/20"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call: {DEVELOPER_INFO.phone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* 12. TALENTLMS SIGNATURE CTA BANNER */}
      <section className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-2xl">
        <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
          Sign up in seconds. Simplify training forever.
        </h2>
        <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto leading-relaxed">
          Join 18,500+ ambitious learners, university students, and enterprise teams growing on SHEK'sLMS. All tracks subsidized strictly below ₹800.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => setActiveNavTab('register')}
            className="px-8 py-4 rounded-2xl text-sm font-bold bg-white text-blue-900 hover:bg-blue-50 shadow-xl transition-all hover:scale-105"
          >
            Register for Course (&lt; ₹800)
          </button>
          <button
            onClick={() => setActiveNavTab('portal')}
            className="px-6 py-4 rounded-2xl text-sm font-semibold bg-blue-950/40 hover:bg-blue-950/60 text-white border border-blue-300/30 transition-colors"
          >
            Log in to Portal →
          </button>
        </div>

        <p className="text-xs text-blue-200">
          Official URL: <strong>{DEVELOPER_INFO.website}</strong> • Support Line: <strong>+91 {DEVELOPER_INFO.phone}</strong>
        </p>
      </section>
    </div>
  );
};
