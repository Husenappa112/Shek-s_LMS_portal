import React from 'react';
import { DEVELOPER_INFO } from '../../data/mockData';
import {
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  GitBranch,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-12 py-4">
      {/* Header with Logo */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xs max-w-4xl mx-auto text-center space-y-4">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-500/50 shadow-xl bg-black">
            <img
              src={DEVELOPER_INFO.logoUrl}
              alt="SHEK's LMS Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <span className="text-xs font-black text-amber-600 uppercase tracking-widest">
              Official Platform · {DEVELOPER_INFO.website}
            </span>
            <p className="text-xs text-slate-500 font-serif italic mt-0.5">
              "{DEVELOPER_INFO.motto}"
            </p>
          </div>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Next-Generation Enterprise Learning & Engineering Training
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          SHEK'sLMS was founded with a clear objective: eliminate the gap between passive video tutorials and the high-rigor engineering demands of modern software and security organizations.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold">
          <span>Portal Domain:</span>
          <a href={DEVELOPER_INFO.webUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-700">
            {DEVELOPER_INFO.website}
          </a>
        </div>
      </div>

      {/* Developer Profile Spotlight */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white rounded-3xl p-8 sm:p-12 border border-slate-800 shadow-xl max-w-4xl mx-auto">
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
              Lead Architect & Founder ({DEVELOPER_INFO.gender})
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {DEVELOPER_INFO.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Full-Stack Architect & Engineering Lead specializing in scalable multi-tenant SaaS systems, React 19, TypeScript, Node.js microservices, and applied Google Gemini AI workflows. Based in {DEVELOPER_INFO.location}.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs">
              <a
                href={`tel:${DEVELOPER_INFO.phone}`}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black transition-all shadow-md shadow-amber-500/30"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call: {DEVELOPER_INFO.phone}</span>
              </a>

              <a
                href={`mailto:${DEVELOPER_INFO.email}`}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold transition-all"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{DEVELOPER_INFO.email}</span>
              </a>

              <a
                href={DEVELOPER_INFO.webUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-semibold transition-all"
              >
                <span>{DEVELOPER_INFO.website}</span>
              </a>

              <span className="flex items-center gap-1.5 text-slate-400 font-medium">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                <span>{DEVELOPER_INFO.location}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Core Architectural Pillars */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <ShieldCheck className="w-6 h-6 text-blue-600" />
          <h3 className="font-bold text-slate-900 text-sm">Multi-Tenant Isolation</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Data security enforced with organizationId scoping across Prisma ORM and database entities.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <GitBranch className="w-6 h-6 text-emerald-600" />
          <h3 className="font-bold text-slate-900 text-sm">Hands-on Capstones</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Every learner builds and delivers an end-to-end industrial software or security project with 1-on-1 code reviews.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <Sparkles className="w-6 h-6 text-purple-600" />
          <h3 className="font-bold text-slate-900 text-sm">2026 AI Intelligence</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            AI course creator, assessment generator, and contextual learning assistant with source references.
          </p>
        </div>
      </div>
    </div>
  );
};
