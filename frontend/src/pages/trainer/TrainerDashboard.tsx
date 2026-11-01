import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { Course } from '../../types';
import {
  BookPlus,
  Users,
  CheckCircle2,
  TrendingUp,
  Plus,
  X,
  Sparkles,
  Bot,
  Wand2,
} from 'lucide-react';

export const TrainerDashboard: React.FC = () => {
  const { courses, addCourse } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Manual Course Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Engineering & Technology');
  const [level, setLevel] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('BEGINNER');
  const [durationMinutes, setDurationMinutes] = useState(45);

  // AI Course Generator State
  const [aiTopic, setAiTopic] = useState('Full-Stack TypeScript & Microservices Architecture');
  const [aiAudience, setAiAudience] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('INTERMEDIATE');

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    const newCourse: Course = {
      id: `course-${Date.now()}`,
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description,
      thumbnailUrl:
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
      category,
      level,
      durationMinutes: Number(durationMinutes),
      passPercentage: 80,
      certificateEnabled: true,
      instructor: 'Ananya Iyer',
      trainer: {
        name: 'Ananya Iyer',
        title: 'Senior Technical Trainer',
        experience: '8+ Years Industry Exp',
        company: 'CloudScale Technologies',
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      },
      scheduleTiming: 'Mon-Fri 7:30 PM - 9:00 PM IST',
      batchStartDate: 'Rolling Weekly Batches',
      price: '₹14,999 (Corporate)',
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
    setIsModalOpen(false);
    setTitle('');
    setDescription('');
  };

  const handleGenerateWithAI = async () => {
    setIsAiGenerating(true);

    try {
      const res = await fetch('http://127.0.0.1:5000/api/v1/ai/generate-course', {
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
            description: aiData.description || `Comprehensive TalentCraft™ AI enterprise curriculum on ${aiTopic}.`,
            thumbnailUrl:
              'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
            category: aiData.category || 'Modern AI & Cloud Engineering',
            level: aiAudience,
            durationMinutes: aiData.durationMinutes || 60,
            passPercentage: 80,
            certificateEnabled: true,
            instructor: 'Shekanna H (Chief Architect & Founder)',
            trainer: {
              name: 'Shekanna H (Male)',
              title: 'Chief LMS Architect & Founder',
              experience: 'Founder & Full-Stack Architect',
              company: "SHEK'sLMS Global",
              avatarUrl: '/assets/developer-shekanna.jpg',
            },
            scheduleTiming: 'Mon, Wed, Fri 7:30 PM - 9:00 PM IST',
            batchStartDate: 'Upcoming Weekly Batch',
            price: '₹599 (Subsidized < ₹800)',
            capstoneProject: {
              title: `${aiTopic} Industrial Capstone`,
              description: `Deliver a production-ready application demonstrating complete mastery of ${aiTopic}.`,
              industryScenario: 'High-throughput architecture with enterprise security controls and CI/CD.',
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

          // If AI also generated assessment questions, add a Quiz module
          if (aiData.assessment?.questions?.length) {
            generatedCourse.modules.push({
              id: `mod-ai-quiz-${Date.now()}`,
              title: 'Module: TalentCraft™ AI Competency Assessment',
              order: generatedCourse.modules.length + 1,
              lessons: [
                {
                  id: `les-ai-quiz-${Date.now()}`,
                  title: 'Certification Knowledge Check',
                  type: 'QUIZ',
                  durationMinutes: 20,
                  order: 1,
                  isRequired: true,
                  assessment: {
                    id: `quiz-ai-${Date.now()}`,
                    title: aiData.assessment.title || `${aiTopic} Assessment`,
                    timeLimitMinutes: 20,
                    passPercentage: 80,
                    questions: aiData.assessment.questions.map((q: any, qIdx: number) => ({
                      id: `q-ai-${qIdx}`,
                      type: 'MCQ',
                      prompt: q.prompt,
                      points: 10,
                      options: (q.options || []).map((opt: any, optIdx: number) => ({
                        id: `opt-${qIdx}-${optIdx}`,
                        text: opt.text,
                        isCorrect: Boolean(opt.isCorrect),
                      })),
                      explanation: q.explanation || 'Verified compliance with architecture standards.',
                    })),
                  },
                },
              ],
            });
          }

          addCourse(generatedCourse);
          setIsAiGenerating(false);
          setIsAiModalOpen(false);
          return;
        }
      }
    } catch {
      // Backend temporarily offline, use intelligent fallback
    }

    // Fallback curriculum generation
    setTimeout(() => {
      const generatedCourse: Course = {
        id: `course-ai-${Date.now()}`,
        title: aiTopic,
        slug: aiTopic.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: `Comprehensive TalentCraft™ AI-generated enterprise curriculum on ${aiTopic}. Covers foundational theory, practical production patterns, security guidelines, and verified assessment checks.`,
        thumbnailUrl:
          'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
        category: 'Modern AI & Cloud Engineering',
        level: aiAudience,
        durationMinutes: 60,
        passPercentage: 80,
        certificateEnabled: true,
        instructor: 'Shekanna H (Chief Architect & Founder)',
        trainer: {
          name: 'Shekanna H (Male)',
          title: 'Founder & Chief Architect',
          experience: 'Founder & Full-Stack Architect',
          company: "SHEK'sLMS Global",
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
                textContent: `# ${aiTopic} — Enterprise Foundations\n\nGenerated by SHEK'sLMS TalentCraft™ AI Engine.\n\n### Strategic Objectives:\n- Establish production-ready domain knowledge.\n- Follow strict corporate data protection standards.\n- Apply repeatable workflows across distributed teams.\n\n### Best Practices:\n1. Audit architecture against industry compliance benchmarks.\n2. Maintain comprehensive automated test suites.\n3. Integrate continuous monitoring and telemetry.`,
              },
              {
                id: `les-ai-gen-2`,
                title: `1.2 Practical Implementation Case Study`,
                type: 'DOCUMENT',
                durationMinutes: 20,
                order: 2,
                isRequired: true,
                textContent: `### Case Study: Production Deployment\n\nReview this walkthrough of real-world implementation trade-offs, scalability considerations, and error recovery patterns.`,
              },
            ],
          },
          {
            id: `mod-ai-gen-2`,
            title: `Module 2: AI-Generated Competency Assessment`,
            order: 2,
            lessons: [
              {
                id: `les-ai-gen-3`,
                title: `2.1 Mastery Quiz & Verification Check`,
                type: 'QUIZ',
                durationMinutes: 20,
                order: 1,
                isRequired: true,
                assessment: {
                  id: `quiz-ai-${Date.now()}`,
                  title: `${aiTopic} Competency Quiz`,
                  timeLimitMinutes: 20,
                  passPercentage: 80,
                  questions: [
                    {
                      id: `q-ai-1`,
                      type: 'MCQ',
                      prompt: `What is the primary architectural principle when implementing ${aiTopic} in enterprise environments?`,
                      points: 10,
                      options: [
                        { id: 'opt-a1', text: 'Decoupled services with strict interface contracts and automated testing', isCorrect: true },
                        { id: 'opt-a2', text: 'Single monolithic database without schema validation', isCorrect: false },
                        { id: 'opt-a3', text: 'Bypassing access control for internal requests', isCorrect: false },
                      ],
                      explanation: 'Modular decoupled services with explicit validation and automated test coverage ensure resilience and compliance.',
                    },
                    {
                      id: `q-ai-2`,
                      type: 'MCQ',
                      prompt: 'How should sensitive configuration and secrets be handled according to enterprise security standards?',
                      points: 10,
                      options: [
                        { id: 'opt-b1', text: 'Committed directly into source control repositories', isCorrect: false },
                        { id: 'opt-b2', text: 'Injected via secure environment variables or vault secret managers', isCorrect: true },
                        { id: 'opt-b3', text: 'Hardcoded in client-side bundles', isCorrect: false },
                      ],
                      explanation: 'Enterprise standards require all secrets and keys to be managed through external secret vaults or environment variables.',
                    },
                  ],
                },
              },
            ],
          },
        ],
      };

      addCourse(generatedCourse);
      setIsAiGenerating(false);
      setIsAiModalOpen(false);
    }, 800);
  };

  return (
    <div className="space-y-8">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Trainer & Curriculum Studio</h1>
          <p className="text-xs text-slate-500">
            Author courses, generate AI curricula, and evaluate learner completions
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* AI Course Creator Button (2026 Feature) */}
          <button
            onClick={() => setIsAiModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md shadow-indigo-500/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Course Creator</span>
          </button>

          {/* Standard Course Creator */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Course</span>
          </button>
        </div>
      </div>

      {/* Trainer Metrics Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Courses</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <BookPlus className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{courses.length}</p>
          <span className="text-[11px] text-emerald-600 font-medium">100% Published</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active Learners</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">530</p>
          <span className="text-[11px] text-slate-500">Across 2 organizations</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Avg. Pass Rate</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">88.4%</p>
          <span className="text-[11px] text-emerald-600 font-medium">+3.2% vs last month</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Training Hours</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">1,240 hrs</p>
          <span className="text-[11px] text-slate-500">Platform-wide engagement</span>
        </div>
      </div>

      {/* Courses Managed Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Authored Courses</h2>
            <p className="text-xs text-slate-500">Curricula and assessments managed by your account</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Course Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Level</th>
                <th className="p-4">Modules & Lessons</th>
                <th className="p-4">Enrolled</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-bold text-slate-900">{course.title}</p>
                        <p className="text-[11px] text-slate-400">{course.durationMinutes} minutes</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-medium text-slate-700">{course.category}</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                      {course.level}
                    </span>
                  </td>
                  <td className="p-4">
                    {course.modules.length} modules, {course.modules.flatMap((m) => m.lessons).length}{' '}
                    lessons
                  </td>
                  <td className="p-4 font-bold text-slate-900">{course.enrolledLearnersCount}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {course.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Course Generator Modal (2026 Feature Showcase) */}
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
                  <p className="text-xs text-purple-600 font-semibold">Powered by Google Gemini 3.8 Flash • Fee &lt; ₹800</p>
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
                  <li>Verifiable certificate criteria with 80% passing grade</li>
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

      {/* Manual Course Creation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Create New Course</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Advanced Cloud Security Architecture"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Course learning objectives and syllabus summary..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Information Security & Compliance">Information Security</option>
                    <option value="Modern AI & Machine Learning">AI & Machine Learning</option>
                    <option value="Engineering & Technology">Engineering</option>
                    <option value="Leadership & Workplace">Leadership</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    min="10"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Level</label>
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

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                >
                  Publish Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
