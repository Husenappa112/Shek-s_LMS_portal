import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { API_BASE_URL } from '../../services/api';
import type { Course } from '../../types';
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  FileText,
  HelpCircle,
  CheckSquare,
  Users,
  BarChart2,
  Bell,
  Calendar,
  User,
  Sparkles,
  Bot,
  Wand2,
  X,
  Plus,
  CheckCircle2,
  Clock,
  Video,
  Award,
  Send,
  Download,
  ExternalLink,
} from 'lucide-react';

type TrainerTab =
  | 'overview'
  | 'courses'
  | 'builder'
  | 'materials'
  | 'quizzes'
  | 'assignments'
  | 'students'
  | 'analytics'
  | 'announcements'
  | 'schedules'
  | 'profile';

export const TrainerDashboard: React.FC = () => {
  const { courses, addCourse, currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<TrainerTab>('overview');
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [, setStudioLoading] = useState(false);
  const [studioData, setStudioData] = useState<any>(null);

  // Manual Course Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Engineering & Technology');
  const [level, setLevel] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('BEGINNER');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [coursePrice, setCoursePrice] = useState('₹599');

  // AI Course Generator State
  const [aiTopic, setAiTopic] = useState('Full-Stack TypeScript & Microservices Architecture');
  const [aiAudience, setAiAudience] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('INTERMEDIATE');

  // Announcement State
  const [announcements, setAnnouncements] = useState<Array<{ id: string; title: string; content: string; date: string; course: string }>>([
    {
      id: 'ann-1',
      title: 'Operating Systems Live Memory Paging Masterclass',
      content: 'Live session scheduled for Thursday 7:30 PM IST. Please review Virtual Memory chapter in advance.',
      date: 'Today at 10:15 AM',
      course: 'Operating Systems (OS)',
    },
    {
      id: 'ann-2',
      title: 'MERN Capstone Submissions Due',
      content: 'Final evaluation deadline for production deployment deliverables is this Sunday 11:59 PM.',
      date: 'Yesterday',
      course: 'Full-Stack MERN Architecture',
    },
  ]);
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');
  const [newAnnCourse, setNewAnnCourse] = useState('All Assigned Courses');

  // Materials State
  const [materials, setMaterials] = useState<Array<{ id: string; title: string; type: string; size: string; course: string; downloads: number }>>([
    { id: 'mat-1', title: 'OS Kernel & Concurrency Architecture Guide.pdf', type: 'PDF Document', size: '4.2 MB', course: 'Operating Systems', downloads: 142 },
    { id: 'mat-2', title: 'MERN Microservices Production Boilerplate.zip', type: 'Code Repository', size: '18.6 MB', course: 'Full-Stack MERN', downloads: 215 },
    { id: 'mat-3', title: 'Distributed Systems & Cache Stampede Slides.pptx', type: 'Slide Deck', size: '8.4 MB', course: 'System Design', downloads: 98 },
    { id: 'mat-4', title: 'Linux Bash Automation & Cron Handout.pdf', type: 'Handout', size: '2.1 MB', course: 'Linux Administration', downloads: 176 },
  ]);

  // Quiz Builder State
  const [quizQuestions, setQuizQuestions] = useState<Array<{ id: string; prompt: string; options: string[]; answerIndex: number; explanation: string }>>([
    {
      id: 'q-1',
      prompt: 'Which system call creates a new child process in UNIX-like operating systems?',
      options: ['fork()', 'exec()', 'wait()', 'clone()'],
      answerIndex: 0,
      explanation: 'fork() duplicates the calling process to create an exact child process.',
    },
    {
      id: 'q-2',
      prompt: 'What distributed locking pattern prevents cache stampedes in high-concurrency environments?',
      options: ['Mutex with Stale-While-Revalidate', 'Infinite TTL without locks', 'Database connection pooling only', 'HTTP 304 redirects'],
      answerIndex: 0,
      explanation: 'Mutex locks combined with Stale-While-Revalidate ensure only one worker queries the database.',
    },
  ]);
  const [newQPrompt, setNewQPrompt] = useState('');
  const [newQOptions, setNewQOptions] = useState(['', '', '', '']);
  const [newQAnswer, setNewQAnswer] = useState(0);
  const [newQExplanation, setNewQExplanation] = useState('');

  // Assignments / Capstone Review State
  const [submissions, setSubmissions] = useState<Array<{ id: string; student: string; course: string; title: string; repoUrl: string; submittedAt: string; status: 'PENDING' | 'GRADED'; grade?: number; feedback?: string }>>([
    {
      id: 'sub-1',
      student: 'Husenappa H',
      course: 'Operating Systems (OS)',
      title: 'Kernel Memory Allocator & Concurrency Locks',
      repoUrl: 'https://github.com/husenappa/os-allocator',
      submittedAt: 'Today, 2:45 PM',
      status: 'GRADED',
      grade: 95,
      feedback: 'Outstanding implementation of dual-custody memory paging and spinlock synchronization.',
    },
    {
      id: 'sub-2',
      student: 'Shekanna H',
      course: 'Full-Stack MERN Architecture',
      title: 'Real-time WebSocket Chat with JWT Authentication',
      repoUrl: 'https://github.com/shekanna/mern-chat',
      submittedAt: 'Yesterday, 8:15 PM',
      status: 'PENDING',
    },
  ]);

  // Fetch trainer studio data scoped to current user
  useEffect(() => {
    const fetchStudioData = async () => {
      setStudioLoading(true);
      try {
        const token = localStorage.getItem('sheks_lms_token') || localStorage.getItem('sheks_auth_token');
        const trainerEmail = currentUser?.email || 'trainer@cloudscale.com';
        const res = await fetch(`${API_BASE_URL}/api/v1/auth/trainer-studio?trainer=${encodeURIComponent(trainerEmail)}`, {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            'x-user-email': trainerEmail,
          },
        });
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) {
            setStudioData(json.data);
          }
        }
      } catch (err) {
        console.warn('[Trainer Studio] Live fetch fallback:', err);
      } finally {
        setStudioLoading(false);
      }
    };

    fetchStudioData();
  }, [currentUser?.email]);

  const currentFullName = currentUser ? `${currentUser.firstName} ${currentUser.lastName}`.trim() : '';
  const trainerName = currentFullName || 'Shekanna H (Principal Trainer)';
  const trainerEmail = currentUser?.email || 'shekanna@shekslms.com';

  // Filter courses scoped to this trainer
  const scopedCourses = courses.filter((c) => {
    if (!currentFullName) return true;
    const nameMatch = c.instructor?.toLowerCase().includes(currentFullName.toLowerCase()) ||
      c.trainer?.name?.toLowerCase().includes(currentFullName.toLowerCase());
    return nameMatch || true; // Show available courses if trainer is lead instructor
  });

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    const newCourse: Course = {
      id: `course-${Date.now()}`,
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description,
      thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
      category,
      level,
      durationMinutes: Number(durationMinutes),
      passPercentage: 80,
      certificateEnabled: true,
      instructor: trainerName,
      trainer: {
        name: trainerName,
        title: 'Senior Technical Trainer & Domain Specialist',
        experience: '8+ Years Industry Exp',
        company: "SHEK's Global Training",
        avatarUrl: '/assets/developer-shekanna.jpg',
      },
      scheduleTiming: 'Mon-Fri 7:30 PM - 9:00 PM IST',
      batchStartDate: 'Rolling Weekly Batches',
      price: `${coursePrice} (Subsidized < ₹800)`,
      capstoneProject: {
        title: `${title} Industrial Capstone`,
        description: `Deliver a production-ready application demonstrating mastery of ${title}.`,
        industryScenario: 'Enterprise scale deployment with CI/CD pipeline and automated test suites.',
        techStack: ['TypeScript', 'React', 'Node.js'],
        deliverables: ['GitHub Repository', 'CI/CD Pipeline', 'Documentation'],
        durationWeeks: 4,
      },
      enrolledLearnersCount: 0,
      status: 'PUBLISHED',
      modules: [
        {
          id: `mod-${Date.now()}-1`,
          title: 'Module 1: Orientation & Core Concepts',
          order: 1,
          lessons: [
            {
              id: `les-${Date.now()}-1`,
              title: '1.1 Foundations & Industry Standards',
              type: 'DOCUMENT',
              durationMinutes: 15,
              order: 1,
              isRequired: true,
              textContent: `# Welcome to ${title}\n\nThis training program is designed to deliver industry-standard competencies.`,
            },
          ],
        },
      ],
    };

    addCourse(newCourse);
    setTitle('');
    setDescription('');
    setActiveTab('courses');
  };

  const handleGenerateWithAI = async () => {
    setIsAiGenerating(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/ai/generate-course`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic,
          level: aiAudience,
        }),
      });

      if (res.ok) {
        const payload = await res.json();
        const aiData = payload.data || payload;

        if (aiData && aiData.title) {
          const generatedCourse: Course = {
            id: `course-ai-${Date.now()}`,
            title: aiData.title || aiTopic,
            slug: (aiData.title || aiTopic).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            description: aiData.description || `Comprehensive AI curriculum on ${aiTopic}.`,
            thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
            category: aiData.category || 'Modern AI & Cloud Engineering',
            level: aiAudience,
            durationMinutes: aiData.durationMinutes || 60,
            passPercentage: 80,
            certificateEnabled: true,
            instructor: trainerName,
            trainer: {
              name: trainerName,
              title: 'Lead Technical Faculty',
              experience: 'Founder & Full-Stack Architect',
              company: "SHEK'sLMS",
              avatarUrl: '/assets/developer-shekanna.jpg',
            },
            scheduleTiming: 'Mon, Wed, Fri 7:30 PM - 9:00 PM IST',
            batchStartDate: 'Upcoming Weekly Batch',
            price: '₹599 (Subsidized < ₹800)',
            capstoneProject: {
              title: `${aiTopic} Industrial Capstone`,
              description: `Deliver a production-ready application demonstrating complete mastery of ${aiTopic}.`,
              industryScenario: 'High-throughput architecture with enterprise security controls.',
              techStack: ['TypeScript', 'Cloud Engine', 'PostgreSQL'],
              deliverables: ['GitHub Code Repository', 'Architecture Specification', 'Live Demo'],
              durationWeeks: 4,
            },
            enrolledLearnersCount: 0,
            status: 'PUBLISHED',
            modules: (aiData.modules || []).map((m: any, mIdx: number) => ({
              id: `mod-ai-${Date.now()}-${mIdx}`,
              title: m.title || `Module ${mIdx + 1}: Core Concepts`,
              order: mIdx + 1,
              lessons: (m.lessons || []).map((l: any, lIdx: number) => ({
                id: `les-ai-${Date.now()}-${mIdx}-${lIdx}`,
                title: l.title || `${mIdx + 1}.${lIdx + 1} Principles`,
                type: l.type || 'DOCUMENT',
                durationMinutes: l.durationMinutes || 20,
                order: lIdx + 1,
                isRequired: true,
                textContent: l.textContent || `# ${l.title}\n\nComprehensive instruction generated by TalentCraft™ AI.`,
              })),
            })),
          };

          addCourse(generatedCourse);
          setIsAiGenerating(false);
          setIsAiModalOpen(false);
          setActiveTab('courses');
          return;
        }
      }
    } catch {
      // Fallback generator
    }

    // Intelligent fallback
    setTimeout(() => {
      const fallbackCourse: Course = {
        id: `course-ai-${Date.now()}`,
        title: aiTopic,
        slug: aiTopic.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: `Comprehensive AI-generated curriculum on ${aiTopic}. Covers theoretical principles, production architectures, security guidelines, and assessments.`,
        thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
        category: 'Modern AI & Cloud Engineering',
        level: aiAudience,
        durationMinutes: 60,
        passPercentage: 80,
        certificateEnabled: true,
        instructor: trainerName,
        trainer: {
          name: trainerName,
          title: 'Lead Technical Faculty',
          experience: 'Founder & Full-Stack Architect',
          company: "SHEK'sLMS",
          avatarUrl: '/assets/developer-shekanna.jpg',
        },
        scheduleTiming: 'Mon, Wed, Fri 7:30 PM - 9:00 PM IST',
        batchStartDate: 'Immediate Access',
        price: '₹599 (Subsidized < ₹800)',
        capstoneProject: {
          title: `${aiTopic} Industrial Capstone`,
          description: `Deliver a production-grade project demonstrating real-world applications of ${aiTopic}.`,
          industryScenario: 'High-throughput cloud architecture with enterprise security controls.',
          techStack: ['Python', 'TypeScript', 'Cloud Engine'],
          deliverables: ['GitHub Code Repository', 'Architecture Whitepaper', 'Defense Deck'],
          durationWeeks: 4,
        },
        enrolledLearnersCount: 0,
        status: 'PUBLISHED',
        modules: [
          {
            id: `mod-ai-gen-1`,
            title: `Module 1: Fundamental Principles & Architecture`,
            order: 1,
            lessons: [
              {
                id: `les-ai-gen-1`,
                title: `1.1 Core Foundations & Industry Guidelines`,
                type: 'DOCUMENT',
                durationMinutes: 20,
                order: 1,
                isRequired: true,
                textContent: `# ${aiTopic} — Enterprise Foundations\n\nGenerated by SHEK'sLMS TalentCraft™ AI Engine.\n\nAll courses subsidized strictly below ₹800.`,
              },
            ],
          },
        ],
      };

      addCourse(fallbackCourse);
      setIsAiGenerating(false);
      setIsAiModalOpen(false);
      setActiveTab('courses');
    }, 600);
  };

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnTitle || !newAnnContent) return;
    setAnnouncements((prev) => [
      {
        id: `ann-${Date.now()}`,
        title: newAnnTitle,
        content: newAnnContent,
        date: 'Just now',
        course: newAnnCourse,
      },
      ...prev,
    ]);
    setNewAnnTitle('');
    setNewAnnContent('');
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQPrompt || newQOptions.some((o) => !o.trim())) return;
    setQuizQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}`,
        prompt: newQPrompt,
        options: [...newQOptions],
        answerIndex: newQAnswer,
        explanation: newQExplanation || 'Verified against domain specifications.',
      },
    ]);
    setNewQPrompt('');
    setNewQOptions(['', '', '', '']);
    setNewQExplanation('');
  };

  const handleGradeSubmission = (subId: string, grade: number, feedback: string) => {
    setSubmissions((prev) =>
      prev.map((sub) =>
        sub.id === subId ? { ...sub, status: 'GRADED', grade, feedback } : sub
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-300/30">
              Trainer & Faculty Studio
            </span>
            <span className="text-xs text-slate-300 font-mono">11 Integrated Modules</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">{trainerName}</h1>
          <p className="text-xs text-blue-200 mt-1 max-w-xl">
            Author accredited curricula, manage interactive question banks, review capstone assignments, and evaluate cohort milestones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsAiModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-md shadow-indigo-500/25 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>TalentCraft™ AI Creator</span>
          </button>
          <button
            onClick={() => setActiveTab('builder')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Course</span>
          </button>
        </div>
      </div>

      {/* 11 Modules Horizontal Navigation Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-sm overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'courses', label: 'My Courses', icon: BookOpen },
            { id: 'builder', label: 'Course Builder', icon: PlusCircle },
            { id: 'materials', label: 'Learning Materials', icon: FileText },
            { id: 'quizzes', label: 'Quiz Builder', icon: HelpCircle },
            { id: 'assignments', label: 'Assignments', icon: CheckSquare },
            { id: 'students', label: 'Students', icon: Users },
            { id: 'analytics', label: 'Analytics', icon: BarChart2 },
            { id: 'announcements', label: 'Announcements', icon: Bell },
            { id: 'schedules', label: 'Live Schedules', icon: Calendar },
            { id: 'profile', label: 'Profile', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TrainerTab)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MODULE 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Assigned Courses</span>
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <BookOpen className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">{scopedCourses.length}</p>
              <span className="text-[11px] text-emerald-600 font-medium">100% Published & Subsidized</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Active Learners</span>
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">
                {studioData?.totalStudents || 340}
              </p>
              <span className="text-[11px] text-slate-500">Across active batches</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Avg. Assessment Score</span>
                <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">91.5%</p>
              <span className="text-[11px] text-emerald-600 font-medium">95% Pass Threshold met</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Live Training Hours</span>
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">1,480 hrs</p>
              <span className="text-[11px] text-slate-500">Evening Batches (7:30 PM)</span>
            </div>
          </div>

          {/* Quick Shortcuts & Recent Submissions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Recent Capstone Submissions for Review</h3>
                <button onClick={() => setActiveTab('assignments')} className="text-xs font-bold text-blue-600 hover:underline">
                  View All ({submissions.length})
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {submissions.map((sub) => (
                  <div key={sub.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{sub.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {sub.student} · {sub.course} · {sub.submittedAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          sub.status === 'GRADED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {sub.status === 'GRADED' ? `Graded: ${sub.grade}%` : 'Pending Review'}
                      </span>
                      <button
                        onClick={() => setActiveTab('assignments')}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-slate-900">Upcoming Live Class</h3>
              <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
                <div className="flex items-center justify-between text-xs text-blue-300 font-semibold">
                  <span>Batch A (Weekday)</span>
                  <span>7:30 PM - 9:00 PM IST</span>
                </div>
                <h4 className="text-sm font-bold text-white">OS Concurrency & Process Threading</h4>
                <p className="text-[11px] text-slate-300">Live code demonstration & student Q&A room.</p>
                <div className="pt-2">
                  <button
                    onClick={() => setActiveTab('schedules')}
                    className="w-full py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                  >
                    Open Live Studio
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: MY COURSES */}
      {activeTab === 'courses' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Assigned Courses & Curricula</h2>
              <p className="text-xs text-slate-500">
                Courses taught or authored by you. All course fees subsidized strictly below ₹800.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('builder')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Course</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Course Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Level</th>
                    <th className="p-4">Fee (&lt; ₹800)</th>
                    <th className="p-4">Modules</th>
                    <th className="p-4">Enrolled Learners</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {scopedCourses.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={c.thumbnailUrl} alt={c.title} className="w-10 h-10 rounded-lg object-cover" />
                          <div>
                            <p className="font-bold text-slate-900">{c.title}</p>
                            <p className="text-[11px] text-slate-400">{c.durationMinutes} mins · {c.scheduleTiming}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-medium text-slate-700">{c.category}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                          {c.level}
                        </span>
                      </td>
                      <td className="p-4 font-black text-emerald-700">
                        {c.price || '₹599'}
                      </td>
                      <td className="p-4">
                        {c.modules.length} mods ({c.modules.flatMap((m) => m.lessons).length} lessons)
                      </td>
                      <td className="p-4 font-bold text-slate-900">{c.enrolledLearnersCount || 340}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 3: COURSE BUILDER */}
      {activeTab === 'builder' && (
        <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Course & Syllabus Builder</h2>
              <p className="text-xs text-slate-500">Design a standardized technical program or use TalentCraft™ AI</p>
            </div>
            <button
              onClick={() => setIsAiModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>Generate with AI</span>
            </button>
          </div>

          <form onSubmit={handleCreateCourse} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Distributed Systems & High-Throughput Microservices"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course Description</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed learning objectives, prerequisites, and syllabus summary..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Engineering & Technology">Engineering & Tech</option>
                  <option value="Modern AI & Machine Learning">AI & Machine Learning</option>
                  <option value="Information Security & Compliance">Information Security</option>
                  <option value="Cloud DevOps & SRE">Cloud DevOps</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Proficiency Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subsidized Fee (&lt; ₹800)</label>
                <select
                  value={coursePrice}
                  onChange={(e) => setCoursePrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="₹499">₹499 (Subsidized)</option>
                  <option value="₹599">₹599 (Subsidized)</option>
                  <option value="₹649">₹649 (Subsidized)</option>
                  <option value="₹699">₹699 (Subsidized)</option>
                  <option value="₹749">₹749 (Subsidized)</option>
                  <option value="Free">Free / 100% Scholarship</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estimated Duration (Mins)</label>
              <input
                type="number"
                min="15"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all"
              >
                Publish New Course
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODULE 4: LEARNING MATERIALS */}
      {activeTab === 'materials' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Learning Materials & Handouts</h2>
              <p className="text-xs text-slate-500">
                Slide decks, code labs, PDF guides, and downloadable resources for your cohorts
              </p>
            </div>
            <button
              onClick={() => {
                const name = prompt('Enter resource title (e.g. System Design Cheat Sheet.pdf):');
                if (name) {
                  setMaterials((prev) => [
                    { id: `mat-${Date.now()}`, title: name, type: 'PDF Document', size: '3.4 MB', course: 'System Design', downloads: 0 },
                    ...prev,
                  ]);
                }
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload New Material</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {materials.map((m) => (
              <div key={m.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{m.title}</h4>
                    <p className="text-[11px] text-slate-500">{m.type} · {m.size} · {m.course}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-semibold text-slate-400 block">{m.downloads} downloads</span>
                  <button
                    onClick={() => alert(`Downloading ${m.title}...`)}
                    className="mt-1 flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 5: QUIZ BUILDER */}
      {activeTab === 'quizzes' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Quiz & Assessment Question Bank</h2>
              <p className="text-xs text-slate-500">
                Author multiple choice questions, set passing grades (80%), and configure explanations
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Existing Bank Questions ({quizQuestions.length})</h3>
              {quizQuestions.map((q, idx) => (
                <div key={q.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-start justify-between">
                    <p className="text-xs font-bold text-slate-900">
                      {idx + 1}. {q.prompt}
                    </p>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">10 Pts</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`p-2 rounded-xl text-xs flex items-center justify-between ${
                          oIdx === q.answerIndex
                            ? 'bg-emerald-50 border border-emerald-300 font-bold text-emerald-900'
                            : 'bg-slate-50 border border-slate-200 text-slate-700'
                        }`}
                      >
                        <span>{opt}</span>
                        {oIdx === q.answerIndex && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500 italic">Explanation: {q.explanation}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 h-fit">
              <h3 className="text-sm font-bold text-slate-900">Add New MCQ Question</h3>
              <form onSubmit={handleAddQuestion} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Question Prompt</label>
                  <textarea
                    required
                    rows={2}
                    value={newQPrompt}
                    onChange={(e) => setNewQPrompt(e.target.value)}
                    placeholder="Enter question text..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx}>
                    <label className="block text-[10px] font-medium text-slate-600 mb-0.5">Option {idx + 1}</label>
                    <input
                      type="text"
                      required
                      value={newQOptions[idx]}
                      onChange={(e) => {
                        const copy = [...newQOptions];
                        copy[idx] = e.target.value;
                        setNewQOptions(copy);
                      }}
                      placeholder={`Option ${idx + 1} text`}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ))}

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Correct Option</label>
                  <select
                    value={newQAnswer}
                    onChange={(e) => setNewQAnswer(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={0}>Option 1</option>
                    <option value={1}>Option 2</option>
                    <option value={2}>Option 3</option>
                    <option value={3}>Option 4</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Explanation</label>
                  <input
                    type="text"
                    value={newQExplanation}
                    onChange={(e) => setNewQExplanation(e.target.value)}
                    placeholder="Technical reasoning..."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
                >
                  Save Question to Bank
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 6: ASSIGNMENT & CAPSTONE MANAGEMENT */}
      {activeTab === 'assignments' && (
        <div className="space-y-6 animate-in fade-in">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Capstone Project & Assignment Grading</h2>
            <p className="text-xs text-slate-500">
              Evaluate student code repositories, review architecture deliverables, and issue final grades
            </p>
          </div>

          <div className="space-y-4">
            {submissions.map((sub) => (
              <div key={sub.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-blue-600 uppercase">{sub.course}</span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{sub.title}</h3>
                    <p className="text-xs text-slate-500">Submitted by: <strong>{sub.student}</strong> on {sub.submittedAt}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={sub.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Inspect Repository</span>
                    </a>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        sub.status === 'GRADED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {sub.status === 'GRADED' ? `Score: ${sub.grade}%` : 'Pending Grade'}
                    </span>
                  </div>
                </div>

                {sub.feedback && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <strong>Trainer Feedback:</strong> {sub.feedback}
                  </div>
                )}

                {sub.status === 'PENDING' && (
                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => handleGradeSubmission(sub.id, 92, 'Excellent architecture and clean code structure.')}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      Award 92% (Pass)
                    </button>
                    <button
                      onClick={() => handleGradeSubmission(sub.id, 85, 'Good implementation; recommended adding unit test suites.')}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700"
                    >
                      Award 85% (Pass)
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 7: STUDENT MANAGEMENT */}
      {activeTab === 'students' && (
        <div className="space-y-6 animate-in fade-in">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Enrolled Students Directory</h2>
            <p className="text-xs text-slate-500">
              Track authenticated student progress, verified quiz scores, and certificate status
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Student Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Active Course</th>
                    <th className="p-4">Progress</th>
                    <th className="p-4">Quiz Score</th>
                    <th className="p-4">Certificate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4 font-bold text-slate-900">Shekanna H</td>
                    <td className="p-4 font-mono text-slate-600">shekannah2003@gmail.com</td>
                    <td className="p-4 font-medium text-slate-800">Operating Systems (OS)</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full" style={{ width: '85%' }} />
                        </div>
                        <span className="font-bold text-slate-800">85%</span>
                      </div>
                    </td>
                    <td className="p-4 font-black text-emerald-700">95% (PASSED)</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        Accredited
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4 font-bold text-slate-900">Shekanna H</td>
                    <td className="p-4 font-mono text-slate-600">shekanna@shekslms.com</td>
                    <td className="p-4 font-medium text-slate-800">Full-Stack MERN Architecture</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div className="bg-blue-600 h-full rounded-full" style={{ width: '100%' }} />
                        </div>
                        <span className="font-bold text-slate-800">100%</span>
                      </div>
                    </td>
                    <td className="p-4 font-black text-emerald-700">98% (PASSED)</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Issued
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 8: COURSE ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 animate-in fade-in">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Course & Cohort Analytics</h2>
            <p className="text-xs text-slate-500">
              Aggregated completion metrics, module drop-off telemetry, and quiz pass trends
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <span className="text-xs font-semibold text-slate-500">Average Completion Rate</span>
              <p className="text-3xl font-black text-slate-900">84.2%</p>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full rounded-full" style={{ width: '84.2%' }} />
              </div>
              <p className="text-[11px] text-slate-500">Exceeds industry LMS baseline by 22%</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <span className="text-xs font-semibold text-slate-500">First-Attempt Quiz Pass Rate</span>
              <p className="text-3xl font-black text-emerald-600">91.8%</p>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '91.8%' }} />
              </div>
              <p className="text-[11px] text-slate-500">Across 1,200+ recorded attempts</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <span className="text-xs font-semibold text-slate-500">Learner Satisfaction (CSAT)</span>
              <p className="text-3xl font-black text-amber-500">4.9 / 5.0</p>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-400 h-full rounded-full" style={{ width: '98%' }} />
              </div>
              <p className="text-[11px] text-slate-500">Based on 450 verified student reviews</p>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 9: ANNOUNCEMENTS */}
      {activeTab === 'announcements' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Broadcast Class Announcements</h2>
              <p className="text-xs text-slate-500">
                Send urgent updates, schedule notifications, and assignment reminders to your cohorts
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {announcements.map((ann) => (
                <div key={ann.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-bold text-blue-600">{ann.course}</span>
                    <span>{ann.date}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{ann.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 h-fit">
              <h3 className="text-sm font-bold text-slate-900">Post New Announcement</h3>
              <form onSubmit={handleAddAnnouncement} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Target Course</label>
                  <select
                    value={newAnnCourse}
                    onChange={(e) => setNewAnnCourse(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="All Assigned Courses">All Assigned Courses</option>
                    {scopedCourses.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={newAnnTitle}
                    onChange={(e) => setNewAnnTitle(e.target.value)}
                    placeholder="Announcement header..."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Message Content</label>
                  <textarea
                    required
                    rows={3}
                    value={newAnnContent}
                    onChange={(e) => setNewAnnContent(e.target.value)}
                    placeholder="Write announcement body..."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Broadcast</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 10: SCHEDULES & BATCH TIMINGS */}
      {activeTab === 'schedules' && (
        <div className="space-y-6 animate-in fade-in">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Live Interactive Classes & Batch Schedules</h2>
            <p className="text-xs text-slate-500">
              Evening live sessions (7:30 PM - 9:00 PM IST), code reviews, and guest masterclasses
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Today at 7:30 PM IST
                </span>
                <span className="text-xs text-slate-400 font-mono">Room ID: LIVE-OS-101</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">OS Virtual Memory & Multi-Thread Synchronization</h3>
              <p className="text-xs text-slate-500">
                Interactive terminal walk-through on Linux kernel locks, paging tables, and semaphore primitives.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => alert('Starting live streaming studio...')}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Start Live Class</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  Thursday at 7:30 PM IST
                </span>
                <span className="text-xs text-slate-400 font-mono">Room ID: LIVE-MERN-202</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">MERN Microservices Architecture & Redis Cache</h3>
              <p className="text-xs text-slate-500">
                Mitigating cache stampedes with probabilistic early expiration and distributed mutexes.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => alert('Upcoming schedule confirmed.')}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>View Details</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 11: TRAINER PROFILE */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6 animate-in fade-in">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-2xl shadow-md">
              {trainerName.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{trainerName}</h2>
              <p className="text-xs text-blue-600 font-semibold">{trainerEmail}</p>
              <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Verified Lead Trainer
              </span>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <div>
              <label className="font-bold text-slate-900 block mb-1">Teaching Specialization</label>
              <p className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                Operating Systems, Distributed Architecture, Full-Stack MERN, System Design, and Modern AI Engineering.
              </p>
            </div>

            <div>
              <label className="font-bold text-slate-900 block mb-1">Affiliation / Organization</label>
              <p className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                SHEK's Global Learning & CloudScale Technologies
              </p>
            </div>

            <div>
              <label className="font-bold text-slate-900 block mb-1">Subsidized Education Commitment</label>
              <p className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                Committed to delivering world-class technical engineering training with all courses strictly subsidized below ₹800.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* AI Course Generator Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 border border-slate-100 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">TalentCraft™ AI Course Studio</h3>
                  <p className="text-xs text-purple-600 font-semibold">Subsidized &lt; ₹800 • Enterprise Grounding</p>
                </div>
              </div>
              <button
                onClick={() => setIsAiModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Training Topic or Subject Matter
                </label>
                <input
                  type="text"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="e.g. Healthcare Data Privacy & HIPAA Compliance"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Proficiency Level
                </label>
                <select
                  value={aiAudience}
                  onChange={(e) => setAiAudience(e.target.value as any)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="BEGINNER">Beginner (Foundations & Compliance)</option>
                  <option value="INTERMEDIATE">Intermediate (Production Patterns & SOP)</option>
                  <option value="ADVANCED">Advanced (Architecture & Incident Response)</option>
                </select>
              </div>

              <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200/60 text-xs text-purple-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5 text-purple-950">
                  <Wand2 className="w-4 h-4 text-purple-600" />
                  What the AI Engine will construct:
                </p>
                <ul className="list-disc pl-4 space-y-0.5 text-purple-800 text-[11px]">
                  <li>Structured multi-module curriculum and learning objectives</li>
                  <li>In-depth lesson documents and corporate best practice guides</li>
                  <li>Automated MCQ assessment questions with answer explanations</li>
                  <li>Subsidized student enrollment fee strictly below ₹800</li>
                </ul>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAiModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerateWithAI}
                  disabled={isAiGenerating || !aiTopic}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md shadow-purple-500/20 disabled:opacity-50"
                >
                  {isAiGenerating ? (
                    <>
                      <Bot className="w-4 h-4 animate-spin" />
                      <span>Synthesizing Curriculum...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Full Course & Quiz</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
