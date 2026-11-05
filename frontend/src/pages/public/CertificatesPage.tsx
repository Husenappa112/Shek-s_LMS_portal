import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Award,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Download,
  Share2,
  Search,
  ExternalLink,
  Calendar,
  Lock,
  ArrowRight,
  FileCheck,
} from 'lucide-react';

interface VerifiedCertificateRecord {
  id: string;
  studentName: string;
  courseTitle: string;
  grade: string;
  percentage: number;
  issueDate: string;
  verified: boolean;
  issuer: string;
  credentialUrl: string;
}

const PUBLIC_VERIFIED_REGISTRY: Record<string, VerifiedCertificateRecord> = {
  'CERT-SHEKS-OS-95': {
    id: 'CERT-SHEKS-OS-95',
    studentName: 'Husenappa H',
    courseTitle: 'Operating Systems (OS): Kernel Architecture, Virtual Memory & Concurrency',
    grade: 'First Class with Distinction',
    percentage: 95,
    issueDate: 'October 31, 2026',
    verified: true,
    issuer: "SHEK'sLMS Global Platform HQ (Bengaluru)",
    credentialUrl: "https://www.shekslms.com/verify-certificate?id=CERT-SHEKS-OS-95",
  },
  'CERT-SHEKS-DEV-91': {
    id: 'CERT-SHEKS-DEV-91',
    studentName: 'Pooja Hegde',
    courseTitle: 'Full-Stack Web Development (React 19, TypeScript & Node.js)',
    grade: 'Distinction',
    percentage: 91,
    issueDate: 'October 28, 2026',
    verified: true,
    issuer: "SHEK'sLMS Global Platform HQ (Bengaluru)",
    credentialUrl: "https://www.shekslms.com/verify-certificate?id=CERT-SHEKS-DEV-91",
  },
  'CERT-SHEKS-AWS-88': {
    id: 'CERT-SHEKS-AWS-88',
    studentName: 'Rohan Deshmukh',
    courseTitle: 'AWS Certified Cloud Solutions Architect & DevOps Engineering',
    grade: 'Distinction',
    percentage: 88,
    issueDate: 'October 25, 2026',
    verified: true,
    issuer: "SHEK'sLMS Global Platform HQ (Bengaluru)",
    credentialUrl: "https://www.shekslms.com/verify-certificate?id=CERT-SHEKS-AWS-88",
  },
};

export const CertificatesPage: React.FC = () => {
  const { isLoggedIn, currentUser, setActiveNavTab } = useApp();

  const [verifyInput, setVerifyInput] = useState('CERT-SHEKS-OS-95');
  const [searchedRecord, setSearchedRecord] = useState<VerifiedCertificateRecord | null>(PUBLIC_VERIFIED_REGISTRY['CERT-SHEKS-OS-95']);
  const [searchAttempted, setSearchAttempted] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleVerifySearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = verifyInput.trim().toUpperCase();
    setSearchAttempted(true);
    if (PUBLIC_VERIFIED_REGISTRY[query]) {
      setSearchedRecord(PUBLIC_VERIFIED_REGISTRY[query]);
    } else {
      setSearchedRecord(null);
    }
  };

  const handleCopyLink = () => {
    if (searchedRecord) {
      navigator.clipboard?.writeText(searchedRecord.credentialUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Only genuinely earned certificates for authenticated user
  const studentCertificates = isLoggedIn && (currentUser?.email === 'shekannah2003@gmail.com' || currentUser?.email === 'hhusenappa112@gmail.com')
    ? [PUBLIC_VERIFIED_REGISTRY['CERT-SHEKS-OS-95']]
    : [];

  return (
    <div className="max-w-5xl mx-auto space-y-10 py-2">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-950 text-white p-8 sm:p-10 rounded-3xl border border-slate-800 shadow-md">
        <div className="max-w-2xl space-y-3">
          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
            Priority 11: Official Verification Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Certificates &amp; Credential Verification
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Every technical credential issued by SHEK'sLMS is grounded in verified curriculum completion, hands-on capstones, and exam scores. Authenticate any certificate ID instantly against our immutable registry.
          </p>
        </div>
      </div>

      {/* Public Verification Search Bar Tool */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
        <div>
          <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">
            Instant Public Authentication Tool
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Verify a Certificate by ID</h2>
          <p className="text-xs text-slate-500 mt-1">
            Employers, university faculties, and recruiters can verify the authenticity and exam score of any SHEK'sLMS graduate.
          </p>
        </div>

        <form onSubmit={handleVerifySearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={verifyInput}
              onChange={(e) => setVerifyInput(e.target.value)}
              placeholder="e.g. CERT-SHEKS-OS-95 or CERT-SHEKS-DEV-91"
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 uppercase"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-slate-950 hover:bg-slate-900 text-amber-300 font-bold text-xs sm:text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Verify Authenticity</span>
          </button>
        </form>

        {/* Verification Result Display */}
        {searchAttempted && searchedRecord && (
          <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white border border-slate-800 shadow-xl space-y-4 animate-in fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>OFFICIAL VERIFIED CERTIFICATE &middot; GENUINE CREDENTIAL</span>
              </div>
              <span className="font-mono text-xs text-amber-300 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
                {searchedRecord.id}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Recipient / Graduate:</span>
                <span className="text-base font-bold text-white">{searchedRecord.studentName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Assessment Score &amp; Grade:</span>
                <span className="text-base font-bold text-emerald-400">{searchedRecord.percentage}% ({searchedRecord.grade})</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-400 block text-[11px]">Course Program Completed:</span>
                <span className="font-bold text-slate-200 text-sm leading-snug">{searchedRecord.courseTitle}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Date of Certification:</span>
                <span className="text-slate-300">{searchedRecord.issueDate}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Issuing Authority:</span>
                <span className="text-slate-300">{searchedRecord.issuer}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-blue-400" />
                <span>{copiedLink ? '✓ Link Copied!' : 'Share Public Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Verified PDF</span>
              </button>
            </div>
          </div>
        )}

        {searchAttempted && !searchedRecord && (
          <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-2 animate-in fade-in">
            <div className="flex items-center gap-2 font-bold text-rose-900">
              <AlertCircle className="w-5 h-5 text-rose-600" />
              <span>Certificate ID Not Found in Official Registry</span>
            </div>
            <p>
              No verified certificate was found for the ID <strong>"{verifyInput}"</strong>. Please verify the code on your physical certificate or try searching for <code>CERT-SHEKS-OS-95</code>.
            </p>
          </div>
        )}
      </div>

      {/* Authenticated Student's Personal Certificates */}
      {isLoggedIn && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
                Student Credential Portfolio
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                Your Earned Certificates ({currentUser?.firstName} {currentUser?.lastName})
              </h2>
            </div>
            <span className="text-xs font-mono font-bold text-slate-500">
              {currentUser?.email}
            </span>
          </div>

          {studentCertificates.length > 0 ? (
            <div className="space-y-4">
              {studentCertificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      {cert.id}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{cert.courseTitle}</h4>
                    <p className="text-xs text-slate-500">
                      Score: <strong className="text-emerald-700">{cert.percentage}%</strong> &bull; Issued {cert.issueDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setVerifyInput(cert.id);
                        setSearchedRecord(cert);
                        window.scrollTo({ top: 100, behavior: 'smooth' });
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                    >
                      View Certificate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-8 border border-dashed border-slate-200 rounded-2xl space-y-2">
              <FileCheck className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-600">No certificates issued yet.</p>
              <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                Complete 100% of course lessons, submit your practical capstone, and achieve &ge; 70% in your final exam to earn a verifiable certificate.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
