import React from 'react';
import { DEVELOPER_INFO } from '../../data/mockData';
import {
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  GitBranch,
  BookOpen,
  Eye,
  Target,
  Lightbulb,
  Cpu,
  Layers,
  BrainCircuit,
  Award,
  Bell,
  CheckCircle2,
  Users,
  MessageSquare,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  const sections = [
    {
      id: '1',
      title: '1. About SHEK\'sLMS',
      desc: "SHEK'sLMS is an integrated learning management platform built specifically to deliver industry-caliber technical training for students, developers, and technology organizations. Combining structured curriculum with live database persistence, hands-on terminal tasks, and AI tutoring, SHEK'sLMS makes deep engineering knowledge accessible and measurable.",
      icon: BookOpen,
      badge: 'Platform Identity',
    },
    {
      id: '2',
      title: '2. Our Vision',
      desc: "To empower every engineering student and technical professional in India with world-class, subsidized industrial education—ensuring cost is never a barrier to mastering operating systems, cloud architecture, and modern software development.",
      icon: Eye,
      badge: 'Core Vision',
    },
    {
      id: '3',
      title: '3. Our Mission',
      desc: "To deliver rigorous, hands-on learning experiences capped strictly below ₹800 per track, pairing theory with real deliverables, verifiable completion credentials, and automated study discipline systems.",
      icon: Target,
      badge: 'Our Mission',
    },
    {
      id: '4',
      title: '4. Why We Built This Platform',
      desc: "Traditional learning platforms often present passive video tutorials without practical execution or meaningful accountability. Students watch lectures but struggle with real-world deployments. SHEK'sLMS bridges this gap with comprehensive module-by-module syllabi, hands-on capstones, and measurable assessment.",
      icon: Lightbulb,
      badge: 'Origin & Purpose',
    },
    {
      id: '5',
      title: '5. Our Learning Methodology',
      desc: "Our 'Concept &rarr; Code &rarr; Challenge &rarr; Capstone' methodology ensures that learners first internalize theoretical mechanisms (e.g. virtual memory translation, distributed consensus), implement concrete solutions, complete assessments, and submit production-ready code.",
      icon: Layers,
      badge: 'Pedagogy',
    },
    {
      id: '6',
      title: '6. Industry-Oriented Learning',
      desc: "Curriculum tracks are architected around technologies demanded by high-scale software teams: Linux kernel administration, AWS multi-region infrastructure, Docker/Kubernetes container orchestration, React 19, TypeScript, and applied LLM workflows.",
      icon: Cpu,
      badge: 'Industry Relevance',
    },
    {
      id: '7',
      title: '7. Practical Projects',
      desc: "Every enrolled track requires the completion of hands-on projects with architectural specifications, test cases, and expected deliverables. From high-availability VPC networks to zero-trust SOC auditors, students build real engineering portfolios.",
      icon: GitBranch,
      badge: 'Real Deliverables',
    },
    {
      id: '8',
      title: '8. AI-Powered Learning Assistance',
      desc: "Integrated with Google Gemini 3.8, our 24/7 AI learning assistant provides grounded explanations for course topics, quizzes, and errors without hallucinating or leaking student data. Designed with single-request locking and progressive token delivery.",
      icon: BrainCircuit,
      badge: 'AI Grounding',
    },
    {
      id: '9',
      title: '9. Continuous Student Assessment',
      desc: "Rather than relying on one-off final exams, SHEK'sLMS measures understanding continuously through self-check MCQs, module quizzes, midterm evaluations, and comprehensive semester exams enforcing a 70% passing threshold.",
      icon: ShieldCheck,
      badge: 'Evaluation Rigor',
    },
    {
      id: '10',
      title: '10. Automated Learning Reminders',
      desc: "Our signature attendance and habit engine allows students to configure preferred study slots, sending in-app and browser notifications when scheduled sessions approach to safeguard study streaks and prevent dropouts.",
      icon: Bell,
      badge: 'Discipline Engine',
    },
    {
      id: '11',
      title: '11. Our Unique Features',
      desc: "Multi-role architecture (Learner, Trainer, Organization Owner, Super Admin), public cryptographic certificate verification, dual-engine MongoDB persistence with resilient store fallbacks, and honest subsidized pricing (< ₹800).",
      icon: Award,
      badge: 'Architectural Edge',
    },
    {
      id: '12',
      title: '12. Contact Information',
      desc: `Headquartered in Bengaluru, Karnataka, India. Architected and managed by Lead Founder Shekanna H. Reach out directly via WhatsApp (+91 7022615394) or email at shekanna@shekslms.com for enterprise batch onboarding.`,
      icon: MessageSquare,
      badge: 'Direct Reach',
    },
  ];

  return (
    <div className="space-y-12 py-2 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-8 sm:p-12 rounded-3xl border border-slate-800 shadow-xl text-center space-y-4">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-xl bg-black">
            <img
              src={DEVELOPER_INFO.logoUrl}
              alt="SHEK's LMS Emblem"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-xs font-black text-amber-400 uppercase tracking-widest bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
            About SHEK'sLMS &middot; {DEVELOPER_INFO.website}
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
          About SHEK'sLMS
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
          SHEK'sLMS combines structured technical education, practical hands-on projects, continuous assessment, automated learning reminders, and verified credentials into one unified multi-tenant platform.
        </p>

        <p className="text-xs text-amber-300 font-serif italic pt-1">
          "{DEVELOPER_INFO.motto}"
        </p>
      </div>

      {/* 12 Dedicated Sections Grid */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
            Institutional Foundations
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            The 12 Pillars of SHEK'sLMS
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Complete institutional overview of our mission, methodology, and technical architecture.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <div
                key={sec.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                      {sec.badge}
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                      <Icon className="w-4 h-4 text-blue-600" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{sec.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{sec.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Founder Profile Spotlight */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white rounded-3xl p-8 sm:p-10 border border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8">
          <div className="relative group shrink-0">
            <div className="w-36 h-48 sm:w-44 sm:h-56 rounded-3xl overflow-hidden ring-4 ring-amber-400/50 shadow-2xl bg-black">
              <img
                src={DEVELOPER_INFO.avatarUrl}
                alt={DEVELOPER_INFO.name}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-amber-500 text-slate-950 px-2.5 py-1 rounded-xl font-black text-[10px] tracking-wider uppercase shadow-md">
              Founder
            </div>
          </div>

          <div className="space-y-3 text-center sm:text-left flex-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Lead Architect &amp; Founder
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {DEVELOPER_INFO.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Full-Stack Architect &amp; Engineering Lead specializing in high-scale multi-tenant SaaS platforms, React 19, TypeScript, Node.js Express, MongoDB, and applied Google Gemini workflows.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs">
              <a
                href="https://wa.me/917022615394"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-md shadow-emerald-500/30"
              >
                <span>WhatsApp: +91 7022615394</span>
              </a>

              <a
                href={`mailto:${DEVELOPER_INFO.email}`}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold transition-all"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{DEVELOPER_INFO.email}</span>
              </a>

              <span className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800/60 text-slate-300 border border-slate-700/50">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>{DEVELOPER_INFO.location}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
