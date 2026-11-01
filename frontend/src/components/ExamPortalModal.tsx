import React, { useState, useEffect } from 'react';
import {
  X,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Award,
  ChevronRight,
  ChevronLeft,
  Flag,
  Sparkles,
} from 'lucide-react';
import type { ScheduledExam, Certificate } from '../types';

interface ExamPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  exam: ScheduledExam | null;
  learnerName: string;
  onExamPassed: (cert: Certificate) => void;
}

interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const ExamPortalModal: React.FC<ExamPortalModalProps> = ({
  isOpen,
  onClose,
  exam,
  learnerName,
  onExamPassed,
}) => {
  if (!isOpen || !exam) return null;

  // Realistic question pool tailored to the exam subject
  const examQuestions: Question[] = [
    {
      id: 1,
      question:
        'In cloud multi-tenant architecture, what is the most secure method to ensure customer data isolation in PostgreSQL/SQLite when sharing a single database instance?',
      options: [
        'A) Relying strictly on client-side frontend filtering before rendering data',
        'B) Enforcing organizationId tenant scoping in every ORM query and utilizing Row-Level Security (RLS)',
        'C) Storing all customer records in a single unindexed JSON column',
        'D) Using identical database user credentials without schema segregation',
      ],
      correctIndex: 1,
      explanation:
        'Row-Level Security (RLS) combined with strict organizationId scoping at the ORM/Prisma query layer guarantees database-enforced multi-tenant isolation, eliminating horizontal data leakages.',
    },
    {
      id: 2,
      question:
        'In React 19 and modern client-side architectures, how does the React Compiler eliminate manual memoization bottlenecks (useMemo / useCallback)?',
      options: [
        'A) It disables re-rendering completely across all components',
        'B) It automatically analyzes JavaScript semantics and injects granular fine-grained memoization at compile-time',
        'C) It forces all state into global immutable Redux stores',
        'D) It runs all React component renders inside a separate Web Worker thread',
      ],
      correctIndex: 1,
      explanation:
        'The React 19 Compiler parses JavaScript AST and dependency relationships at build time, automatically memoizing component values and function handles without requiring developer-written useMemo/useCallback.',
    },
    {
      id: 3,
      question:
        'When architecting high-availability infrastructure on AWS across multiple Availability Zones, which strategy guarantees zero single-point-of-failure for application workloads?',
      options: [
        'A) Deploying a single t3.micro EC2 instance in a public subnet',
        'B) Auto Scaling Group across at least 2 AZs fronted by an Application Load Balancer with Multi-AZ RDS failover',
        'C) Using DNS round-robin without health checks',
        'D) Storing database backups on local instance store volumes',
      ],
      correctIndex: 1,
      explanation:
        'An Application Load Balancer distributing traffic to an Auto Scaling Group across multiple Availability Zones paired with synchronous Multi-AZ RDS database replication ensures automated recovery and continuous uptime.',
    },
    {
      id: 4,
      question:
        'Which security measure best mitigates SQL Injection vulnerabilities in backend Node.js and TypeScript APIs?',
      options: [
        'A) Concatenating user strings directly into SQL queries',
        'B) Using Parameterized Queries and ORMs (like Prisma or TypeORM) with strict schema validation',
        'C) Hashing SQL queries using MD5 before execution',
        'D) Turning off database error logging in production',
      ],
      correctIndex: 1,
      explanation:
        'Parameterized queries treat user input strictly as literal values rather than executable SQL code, preventing malicious query manipulation.',
    },
    {
      id: 5,
      question:
        'What is the primary benefit of deploying automated CI/CD pipelines with containerized Docker images in modern DevOps practices?',
      options: [
        'A) Eliminates the need for code review and unit tests',
        'B) Ensures environmental parity ("works on my machine" resolution), rapid automated rollback, and immutable deployments',
        'C) Increases cloud server hosting costs by 400%',
        'D) Replaces git version control with manual FTP uploads',
      ],
      correctIndex: 1,
      explanation:
        'Containerization packages application dependencies and runtimes uniformly, guaranteeing identical behavior across development, staging, and production clusters with repeatable, automated rollbacks.',
    },
  ];

  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set());
  const [secondsRemaining, setSecondsRemaining] = useState(exam.durationMinutes * 60 || 900);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  // Countdown timer
  useEffect(() => {
    if (isSubmitted) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isSubmitted]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (qId: number, optIdx: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const toggleFlag = (qId: number) => {
    setFlaggedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const handleSubmitExam = () => {
    let correctCount = 0;
    examQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / examQuestions.length) * 100);
    setScore(percentage);
    setIsSubmitted(true);

    if (percentage >= 75) {
      const newCert: Certificate = {
        id: `cert-${Date.now()}`,
        courseId: exam.courseTitle.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        courseTitle: exam.courseTitle,
        recipientName: learnerName || 'Enrolled Student',
        issuedDate: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        certificateCode: `SHEK-${exam.courseTitle.substring(0, 3).toUpperCase()}-2026-${Math.floor(
          1000 + Math.random() * 9000
        )}`,
        grade: percentage,
        organizationName: "SHEK's Learning Network",
      };
      onExamPassed(newCert);
    }
  };

  const currentQ = examQuestions[currentQIndex];
  const isPassed = score !== null && score >= 75;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top Header Bar */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-amber-500/20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-400/50 bg-black shrink-0">
              <img src="/assets/sheks-logo.jpg" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white">
                  SHEK's<span className="text-amber-400">LMS</span> Online Examination Hall
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-400/30">
                  Proctored
                </span>
              </div>
              <p className="text-xs text-slate-300">{exam.title} · {exam.courseTitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {!isSubmitted && (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-amber-400 text-xs font-mono font-bold">
                <Clock className="w-4 h-4 animate-pulse text-amber-400" />
                <span>{formatTime(secondsRemaining)}</span>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!isSubmitted ? (
            <>
              {/* Question Navigation Palette */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-700">Question Palette:</span>
                  <div className="flex items-center gap-1.5">
                    {examQuestions.map((q, idx) => {
                      const isAnswered = selectedAnswers[q.id] !== undefined;
                      const isFlagged = flaggedQuestions.has(q.id);
                      const isCurrent = idx === currentQIndex;

                      return (
                        <button
                          key={q.id}
                          onClick={() => setCurrentQIndex(idx)}
                          className={`w-7 h-7 rounded-lg text-xs font-bold transition-all relative ${
                            isCurrent
                              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-300'
                              : isAnswered
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {idx + 1}
                          {isFlagged && (
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Answered (
                    {Object.keys(selectedAnswers).length})
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> Flagged (
                    {flaggedQuestions.size})
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-slate-200" /> Remaining (
                    {examQuestions.length - Object.keys(selectedAnswers).length})
                  </span>
                </div>
              </div>

              {/* Active Question Box */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                      Question {currentQIndex + 1} of {examQuestions.length}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-2 leading-snug">
                      {currentQ.question}
                    </h3>
                  </div>

                  <button
                    onClick={() => toggleFlag(currentQ.id)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors shrink-0 ${
                      flaggedQuestions.has(currentQ.id)
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{flaggedQuestions.has(currentQ.id) ? 'Flagged' : 'Flag'}</span>
                  </button>
                </div>

                {/* Multiple Choice Options */}
                <div className="space-y-3">
                  {currentQ.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[currentQ.id] === optIdx;

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectOption(currentQ.id, optIdx)}
                        className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm font-medium transition-all flex items-start gap-3 ${
                          isSelected
                            ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-sm ring-1 ring-blue-500'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'border border-slate-300 text-slate-400'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Controls */}
              <div className="flex items-center justify-between pt-2">
                <button
                  disabled={currentQIndex === 0}
                  onClick={() => setCurrentQIndex((prev) => prev - 1)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-3">
                  {currentQIndex < examQuestions.length - 1 ? (
                    <button
                      onClick={() => setCurrentQIndex((prev) => prev + 1)}
                      className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors"
                    >
                      <span>Next Question</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmitExam}
                      className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/30 transition-all hover:scale-105"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Submit Examination</span>
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Result & Scorecard View */
            <div className="space-y-6 text-center py-4 animate-in fade-in zoom-in-95">
              <div
                className={`w-20 h-20 rounded-3xl mx-auto flex items-center justify-center shadow-lg ${
                  isPassed
                    ? 'bg-emerald-100 text-emerald-600 border border-emerald-300'
                    : 'bg-rose-100 text-rose-600 border border-rose-300'
                }`}
              >
                {isPassed ? <Award className="w-10 h-10" /> : <AlertTriangle className="w-10 h-10" />}
              </div>

              <div>
                <span
                  className={`text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                    isPassed
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  {isPassed ? 'Examination Passed' : 'Minimum Threshold Not Met'}
                </span>
                <h2 className="text-3xl font-black text-slate-900 mt-2">
                  Your Score: {score}%
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Passing threshold is 75% · Verified under SHEK'sLMS Examination Authority
                </p>
              </div>

              {isPassed ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2 max-w-lg mx-auto">
                  <p className="font-bold flex items-center justify-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>Official Certification Awarded!</span>
                  </p>
                  <p className="text-emerald-800 leading-relaxed">
                    Congratulations {learnerName}! You have demonstrated rigorous technical mastery. An official verifiable digital certificate has been added to your profile.
                  </p>
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-2 max-w-lg mx-auto">
                  <p className="font-bold">Retake Available in 24 Hours</p>
                  <p className="text-rose-700 leading-relaxed">
                    Review the module explanations below and practice with course resources before your next attempt.
                  </p>
                </div>
              )}

              {/* Question Breakdown and Explanations */}
              <div className="text-left space-y-4 pt-4 border-t border-slate-200">
                <h4 className="text-sm font-bold text-slate-900">
                  Detailed Question Analysis & Explanations:
                </h4>
                <div className="space-y-3">
                  {examQuestions.map((q, idx) => {
                    const userAns = selectedAnswers[q.id];
                    const isCorrect = userAns === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className={`p-4 rounded-2xl border text-xs space-y-2 ${
                          isCorrect
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-rose-50/50 border-rose-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold text-slate-900">
                            Q{idx + 1}: {q.question}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                              isCorrect
                                ? 'bg-emerald-200 text-emerald-900'
                                : 'bg-rose-200 text-rose-900'
                            }`}
                          >
                            {isCorrect ? 'Correct' : 'Incorrect'}
                          </span>
                        </div>
                        <p className="text-slate-600">
                          <strong>Your Answer:</strong>{' '}
                          {userAns !== undefined ? q.options[userAns] : 'Not answered'}
                        </p>
                        {!isCorrect && (
                          <p className="text-emerald-700 font-semibold">
                            <strong>Correct Answer:</strong> {q.options[q.correctIndex]}
                          </p>
                        )}
                        <p className="text-slate-500 text-[11px] bg-white p-2.5 rounded-xl border border-slate-200/60">
                          💡 <strong>Key Rationale:</strong> {q.explanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-center gap-3">
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
