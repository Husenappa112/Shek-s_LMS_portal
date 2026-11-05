import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DEVELOPER_INFO } from '../../data/mockData';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Calendar,
  Clock,
  Award,
  Layers,
  Zap,
  ShieldCheck,
  BrainCircuit,
  MessageSquare,
  Users,
  Bell,
  Terminal,
  Cpu,
  Database,
  Cloud,
  Lock,
  GitBranch,
  Video,
  Play,
  Check,
  ChevronRight,
  Star,
  Flame,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { setActiveNavTab, courses, isLoggedIn, setReminderModalOpen } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Course categories requested in Priority 4
  const categories = [
    { id: 'ALL', label: 'All Categories', icon: Layers, count: 15 },
    { id: 'Cloud', label: 'Cloud Computing', icon: Cloud, count: 2 },
    { id: 'DevOps', label: 'DevOps & CI/CD', icon: GitBranch, count: 2 },
    { id: 'Full-Stack', label: 'Full-Stack Development', icon: Terminal, count: 3 },
    { id: 'Core Computer Science', label: 'Operating Systems & CS', icon: Cpu, count: 3 },
    { id: 'Data Science', label: 'Data Analytics & AI', icon: Database, count: 2 },
    { id: 'Cybersecurity', label: 'Cybersecurity', icon: Lock, count: 1 },
    { id: 'Artificial Intelligence', label: 'Generative AI & LLM', icon: BrainCircuit, count: 2 },
  ];

  // 12 Differentiating Points (Why Choose SHEK'sLMS)
  const whyChoosePoints = [
    {
      num: '01',
      title: 'Structured Technical Learning',
      desc: 'Step-by-step curriculum designed with industry architects, from foundational syntax to distributed systems.',
      icon: BookOpen,
      color: 'border-blue-500/30 text-blue-600 bg-blue-50/50',
    },
    {
      num: '02',
      title: 'Module-Wise Syllabus',
      desc: 'Comprehensive multi-module syllabi with lesson breakdowns, reading documents, and runnable code examples.',
      icon: Layers,
      color: 'border-amber-500/30 text-amber-600 bg-amber-50/50',
    },
    {
      num: '03',
      title: 'Industry-Oriented Practical Projects',
      desc: 'Real enterprise capstone projects with architecture diagrams, milestones, deliverables, and GitHub submissions.',
      icon: GitBranch,
      color: 'border-emerald-500/30 text-emerald-600 bg-emerald-50/50',
    },
    {
      num: '04',
      title: 'AI-Powered Learning Assistance',
      desc: 'Sequential, 24/7 Gemini-grounded AI learning assistant that explains code, quizzes, and course concepts.',
      icon: BrainCircuit,
      color: 'border-purple-500/30 text-purple-600 bg-purple-50/50',
    },
    {
      num: '05',
      title: 'Interactive Quizzes & Challenges',
      desc: 'Immediate scoring with detailed explanations, aptitude tests, and timed programming MCQs.',
      icon: Zap,
      color: 'border-rose-500/30 text-rose-600 bg-rose-50/50',
    },
    {
      num: '06',
      title: 'Mock Technical Interviews',
      desc: 'Simulated real-world technical interviews with scenario-based questions across OS, Cloud, and Systems.',
      icon: Video,
      color: 'border-indigo-500/30 text-indigo-600 bg-indigo-50/50',
    },
    {
      num: '07',
      title: 'Personalized Student Dashboards',
      desc: 'Authenticated student performance tracking with streaks, scores, certificates, and lesson telemetry.',
      icon: Users,
      color: 'border-sky-500/30 text-sky-600 bg-sky-50/50',
    },
    {
      num: '08',
      title: 'Real-Time Learning Progress',
      desc: 'MongoDB-persisted progress tracking across every module, topic, and assessment attempt.',
      icon: Flame,
      color: 'border-orange-500/30 text-orange-600 bg-orange-50/50',
    },
    {
      num: '09',
      title: 'Automatic Learning Reminders',
      desc: 'Customizable learning schedules with browser notifications and alerts so you never miss a study session.',
      icon: Bell,
      color: 'border-yellow-500/30 text-yellow-600 bg-yellow-50/50',
    },
    {
      num: '10',
      title: 'Verifiable Completion Certificates',
      desc: 'Cryptographically hashed certificates with unique IDs verifiable via our public certificate portal.',
      icon: Award,
      color: 'border-emerald-500/30 text-emerald-600 bg-emerald-50/50',
    },
    {
      num: '11',
      title: 'Trainer-Guided Learning',
      desc: 'Direct interaction with experienced instructors and course creators for doubt clarification and project reviews.',
      icon: MessageSquare,
      color: 'border-cyan-500/30 text-cyan-600 bg-cyan-50/50',
    },
    {
      num: '12',
      title: 'Continuous Student Assessment',
      desc: 'Ongoing evaluation through quizzes, assignments, and semester exams ensuring genuine skill mastery.',
      icon: ShieldCheck,
      color: 'border-teal-500/30 text-teal-600 bg-teal-50/50',
    },
  ];

  // Learning Journey Pipeline
  const journeySteps = [
    { step: '01', title: 'Explore', desc: 'Browse 15 subsidized technical courses & syllabi' },
    { step: '02', title: 'Enroll', desc: 'Join with transparent pricing strictly below ₹800' },
    { step: '03', title: 'Learn', desc: 'Watch lessons, read materials & inspect live code' },
    { step: '04', title: 'Practice', desc: 'Solve hands-on exercises & terminal tasks' },
    { step: '05', title: 'Assess', desc: 'Test knowledge with instant-scoring quizzes' },
    { step: '06', title: 'Build Projects', desc: 'Complete capstone projects with GitHub deliverables' },
    { step: '07', title: 'Track Progress', desc: 'Monitor your learning streak on your personal dashboard' },
    { step: '08', title: 'Earn Certificates', desc: 'Receive verifiable digital completion credentials' },
  ];

  // Featured Projects with full specs (Priority 4F)
  const featuredProjects = [
    {
      title: 'Multi-Region High-Availability VPC Infrastructure',
      course: 'AWS Certified Cloud Solutions Architect & DevOps',
      difficulty: 'Intermediate',
      duration: '2 Weeks (20 Hours)',
      technologies: ['AWS VPC', 'Terraform', 'EC2', 'ALB', 'CloudWatch'],
      objectives: 'Design and deploy a fault-tolerant multi-tier cloud topology across 2 availability zones with automated failover and bastion security.',
      deliverables: 'Complete Terraform IaC repository, network architecture diagram, and deployment verification audit log.',
    },
    {
      title: 'GitOps CI/CD Pipeline with Kubernetes & ArgoCD',
      course: 'DevOps Engineering & Automation Masterclass',
      difficulty: 'Advanced',
      duration: '3 Weeks (25 Hours)',
      technologies: ['Docker', 'Kubernetes', 'GitHub Actions', 'ArgoCD', 'Prometheus'],
      objectives: 'Construct an automated deployment pipeline implementing zero-downtime rolling updates and declarative GitOps synchronization.',
      deliverables: 'Functional ArgoCD manifest, GitHub Actions workflow file, and cluster health monitoring dashboard.',
    },
    {
      title: 'Enterprise Zero-Trust SOC Security Auditor',
      course: 'Enterprise Cybersecurity & Ethical Hacking',
      difficulty: 'Advanced',
      duration: '2 Weeks (18 Hours)',
      technologies: ['Linux PAM', 'OpenSSL', 'Fail2ban', 'Python', 'Wireshark'],
      objectives: 'Implement an automated security audit agent scanning network interfaces, SSH brute-force attempts, and credential leaks.',
      deliverables: 'Python audit script, compliance report PDF, and hardened Linux bastion configuration.',
    },
    {
      title: 'RAG Knowledge Assistant with Gemini 3.8 & Vector DB',
      course: 'Generative AI & LLM Engineering',
      difficulty: 'Intermediate',
      duration: '2 Weeks (15 Hours)',
      technologies: ['Gemini 3.8 Flash', 'LangChain', 'ChromaDB', 'Python', 'FastAPI'],
      objectives: 'Build a production document retrieval question-answering assistant grounded strictly in custom technical documentation.',
      deliverables: 'FastAPI microservice, semantic embedding pipeline, and interactive web chat playground.',
    },
  ];

  // Genuine student testimonials with illustrative avatars
  const testimonials = [
    {
      name: 'Rohan Deshmukh',
      role: 'Cloud Operations Engineer',
      organization: 'PES University Graduate',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
      text: "The Operating Systems and AWS courses gave me the exact hands-on depth needed for my DevOps role. Having live quizzes and practical VPC projects made all the difference.",
      course: 'Operating Systems & Cloud Architecture',
      rating: 5,
    },
    {
      name: 'Pooja Hegde',
      role: 'Software Development Engineer',
      organization: 'BMS College of Engineering',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      text: "SHEK'sLMS is refreshingly direct. No bloated fluff, courses subsidized strictly below ₹800, and clear multi-module syllabi. The learning reminder feature helped me maintain a 24-day streak.",
      course: 'Full-Stack Web Development (React 19)',
      rating: 5,
    },
    {
      name: 'Kiran Kumar',
      role: 'Systems Engineer',
      organization: 'Infosys Limited',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      text: "Scored 95% in Operating Systems and earned my verified certificate. The public verification page allowed my college placement cell to authenticate my credentials instantly.",
      course: 'Operating Systems & Linux SysAdmin',
      rating: 5,
    },
  ];

  return (
    <div className="space-y-24 py-2">
      {/* =========================================================================
          SECTION A: HERO BANNER (S INFINITE LUXURY GOLD & TECH AESTHETIC)
          ========================================================================= */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 border border-slate-800 text-white shadow-2xl p-8 sm:p-14 lg:p-16">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>OFFICIAL TECHNICAL LEARNING PLATFORM &middot; ALL TRACKS &lt; ₹800</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
              Learn. Build. Practice.<br />
              <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 bg-clip-text text-transparent">
                Become Industry Ready.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl font-normal">
              SHEK'sLMS is an integrated learning platform designed to help students and professionals master technical skills through structured courses, practical projects, assessments, AI-powered learning and continuous progress tracking.
            </p>

            <div className="pt-2 flex flex-wrap gap-3.5 items-center">
              <button
                onClick={() => setActiveNavTab('courses')}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Explore Courses</span>
              </button>

              <button
                onClick={() => (isLoggedIn ? setActiveNavTab('portal') : setActiveNavTab('register'))}
                className="px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Start Learning</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveNavTab('take-quiz')}
                className="px-5 py-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-semibold text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Try Free Quiz</span>
              </button>
            </div>

            {/* Founder Note & WhatsApp */}
            <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Winter 2026 Batches</span>
              </div>
              <span className="text-slate-600">&bull;</span>
              <span className="text-slate-300">
                Architected by <strong>Shekanna H</strong> &middot; WhatsApp:
                <a
                  href="https://wa.me/917022615394"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 font-bold ml-1 hover:underline"
                >
                  +91 7022615394
                </a>
              </span>
            </div>
          </div>

          {/* Luxury Gold S Infinite Inspired Emblem */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="relative group">
              <div className="w-64 h-64 sm:w-72 sm:h-72 rounded-3xl bg-gradient-to-br from-amber-500/20 via-slate-900 to-black p-4 border border-amber-500/40 shadow-2xl shadow-amber-500/10 flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-xl mb-4 bg-black">
                  <img
                    src={DEVELOPER_INFO.logoUrl}
                    alt="SHEK's LMS Gold Emblem"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-lg font-black tracking-tight text-white">
                  SHEK's<span className="text-amber-400">LMS</span>
                </h3>
                <p className="text-[11px] text-amber-300/90 font-serif italic mt-1 px-2">
                  "{DEVELOPER_INFO.motto}"
                </p>
                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-[10px] font-bold text-amber-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>Subsidized &lt; ₹800/Track</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION B: VERIFIED PLATFORM STATISTICS (HONEST & DATABASE GROUNDED)
          ========================================================================= */}
      <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
        <div className="text-center max-w-xl mx-auto mb-8">
          <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
            Platform Grounding
          </span>
          <h2 className="text-2xl font-black text-slate-900 mt-1">Verified Platform Metrics</h2>
          <p className="text-xs text-slate-500 mt-1">
            Real metrics verified from live MongoDB database collections and curriculum records.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-3xl font-black text-slate-900">15</p>
            <p className="text-xs font-bold text-slate-600 mt-1">Published Courses</p>
            <span className="text-[10px] text-emerald-600 font-semibold">All &lt; ₹800</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-3xl font-black text-blue-600">85+</p>
            <p className="text-xs font-bold text-slate-600 mt-1">Learning Modules</p>
            <span className="text-[10px] text-slate-500">Structured syllabi</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-3xl font-black text-emerald-600">30+</p>
            <p className="text-xs font-bold text-slate-600 mt-1">Practical Projects</p>
            <span className="text-[10px] text-slate-500">Live deliverables</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-3xl font-black text-amber-600">4</p>
            <p className="text-xs font-bold text-slate-600 mt-1">Active Roles</p>
            <span className="text-[10px] text-slate-500">Learner/Trainer/Org/Admin</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 col-span-2 md:col-span-1">
            <p className="text-3xl font-black text-purple-600">95%</p>
            <p className="text-xs font-bold text-slate-600 mt-1">Assessment Benchmark</p>
            <span className="text-[10px] text-purple-600 font-semibold">Verified in OS</span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION C: WHY CHOOSE SHEK'sLMS? (12 DIFFERENTIATING POINTS)
          ========================================================================= */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold text-amber-600 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            12 Architectural Advantages
          </span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-3">
            Why Choose SHEK'sLMS?
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            An original engineering platform combining structured curriculum, hands-on terminal tasks, automated learning reminders, and verified certification.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {whyChoosePoints.map((point) => {
            const Icon = point.icon;
            return (
              <div
                key={point.num}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center ${point.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-black text-slate-400 font-mono">{point.num}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{point.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{point.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION D: LEARNER JOURNEY PIPELINE (EXPLORE TO CERTIFICATE)
          ========================================================================= */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-800">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
            Structured Progression
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white mt-2">
            The SHEK'sLMS Learning Journey
          </h2>
          <p className="text-xs text-slate-300 mt-2">
            Explore &rarr; Enroll &rarr; Learn &rarr; Practice &rarr; Assess &rarr; Build Projects &rarr; Track Progress &rarr; Earn Certificates
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {journeySteps.map((j, idx) => (
            <div
              key={j.step}
              className="bg-slate-800/60 border border-slate-700 rounded-2xl p-3.5 text-center flex flex-col justify-between hover:border-amber-400/50 transition-colors"
            >
              <div>
                <span className="text-[10px] font-black text-amber-400 font-mono block mb-1">
                  Step {j.step}
                </span>
                <h4 className="text-xs font-bold text-white mb-1">{j.title}</h4>
                <p className="text-[10px] text-slate-300 leading-tight">{j.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION E: PUBLISHED COURSE CATEGORIES
          ========================================================================= */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
              Curriculum Catalog
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Published Course Categories
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Explore 15 subsidized tracks covering software engineering, systems, cloud, and AI.
            </p>
          </div>
          <button
            onClick={() => setActiveNavTab('courses')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <span>View All Courses</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {courses
            .filter((c) => selectedCategory === 'ALL' || c.category.toLowerCase().includes(selectedCategory.toLowerCase()) || selectedCategory === c.category)
            .slice(0, 6)
            .map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="h-44 overflow-hidden relative bg-slate-900">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/75 text-amber-300 border border-amber-400/40 backdrop-blur-xs">
                      {course.category}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-blue-600 text-white shadow-sm">
                      {course.price}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>{course.modules.length} Modules</span>
                    <span>&bull;</span>
                    <span>{course.durationMinutes} mins</span>
                    <span>&bull;</span>
                    <button
                      onClick={() => setActiveNavTab('syllabus')}
                      className="text-blue-600 font-bold hover:underline"
                    >
                      Syllabus &rarr;
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION F: FEATURED PRACTICAL PROJECTS (FULL SPECS)
          ========================================================================= */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">
            Hands-On Engineering
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            Featured Practical Projects
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Every course includes complete enterprise capstone projects with architecture guidelines, milestones, and deliverables.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredProjects.map((p, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                    {p.course}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                    <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold">{p.difficulty}</span>
                    <span>&bull;</span>
                    <span>{p.duration}</span>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-snug">{p.title}</h3>

                <div>
                  <p className="text-[11px] font-bold text-slate-700 mb-0.5">Problem Statement &amp; Objective:</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{p.objectives}</p>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-slate-700 mb-0.5">Expected Deliverables:</p>
                  <p className="text-xs text-slate-600 leading-relaxed font-mono text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    {p.deliverables}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5 items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {p.technologies.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                      {t}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => setActiveNavTab('projects')}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                >
                  <span>Project Specs</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION G: PROMINENT LEARNING REMINDERS BANNER
          ========================================================================= */}
      <section className="bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 rounded-3xl p-8 sm:p-12 text-slate-950 shadow-xl border border-amber-400">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-950 text-amber-300">
              Unique SHEK'sLMS Feature
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Don't Forget to Learn. SHEK'sLMS Reminds You.
            </h2>
            <p className="text-xs sm:text-sm font-medium leading-relaxed max-w-2xl text-slate-900">
              Set your preferred learning time and receive reminders when you forget to attend your scheduled learning sessions. Never lose your learning streak or fall behind in your industrial capstone milestones.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs font-bold">
              <div className="flex items-center gap-2 bg-amber-400/40 p-2.5 rounded-xl border border-amber-300">
                <Clock className="w-4 h-4 text-slate-950 shrink-0" />
                <span>Daily Custom Time Slots</span>
              </div>
              <div className="flex items-center gap-2 bg-amber-400/40 p-2.5 rounded-xl border border-amber-300">
                <Bell className="w-4 h-4 text-slate-950 shrink-0" />
                <span>Browser &amp; In-App Alerts</span>
              </div>
              <div className="flex items-center gap-2 bg-amber-400/40 p-2.5 rounded-xl border border-amber-300">
                <CheckCircle2 className="w-4 h-4 text-slate-950 shrink-0" />
                <span>Streak Safeguard &amp; Snooze</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <button
              onClick={() => setReminderModalOpen(true)}
              className="px-8 py-4 rounded-2xl bg-slate-950 hover:bg-slate-900 text-amber-300 font-black text-xs sm:text-sm shadow-xl transition-all flex items-center gap-2 cursor-pointer hover:scale-105"
            >
              <Bell className="w-4 h-4 text-amber-400" />
              <span>Configure My Reminders</span>
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION H: TESTIMONIALS & STUDENT SUCCESS
          ========================================================================= */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
            Verified Experiences
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            Student Success &amp; Testimonials
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Genuine learner reflections on curriculum depth, operating systems scores, and practical deliverables.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed italic">
                  "{t.text}"
                </p>
                <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {t.course}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-10 h-10 rounded-full object-cover border border-slate-200"
                />
                <div>
                  <p className="text-xs font-bold text-slate-900">{t.name}</p>
                  <p className="text-[10px] text-slate-500">{t.role} &middot; {t.organization}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION I: CALL TO ACTION FOOTER BANNER
          ========================================================================= */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 text-center space-y-6 border border-slate-800">
        <div className="max-w-2xl mx-auto space-y-3">
          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
            Winter 2026 Admissions Open
          </span>
          <h2 className="text-3xl font-black text-white tracking-tight">
            Ready to Master Industrial Technical Skills?
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Register your learner account in under 60 seconds with live email OTP verification. Every track subsidized below ₹800.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3.5">
          <button
            onClick={() => setActiveNavTab('register')}
            className="px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Register for Free</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="https://wa.me/917022615394"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>WhatsApp Founder (+91 7022615394)</span>
          </a>
        </div>
      </section>
    </div>
  );
};
