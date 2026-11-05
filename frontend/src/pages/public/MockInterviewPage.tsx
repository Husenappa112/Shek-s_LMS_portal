import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Video,
  Clock,
  Award,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCcw,
  Sparkles,
  ArrowRight,
  BrainCircuit,
  MessageSquare,
  ShieldCheck,
  Cpu,
} from 'lucide-react';

interface InterviewScenario {
  id: string;
  title: string;
  category: string;
  durationMinutes: number;
  difficulty: 'Junior' | 'Mid-Level' | 'Senior Architect';
  questions: {
    question: string;
    rubric: string[];
    hint: string;
  }[];
}

const INTERVIEW_SCENARIOS: InterviewScenario[] = [
  {
    id: 'interview-os',
    title: 'Operating Systems & Concurrency Deep Dive',
    category: 'Core Computer Science',
    durationMinutes: 30,
    difficulty: 'Mid-Level',
    questions: [
      {
        question: 'Explain the difference between a Process and a Thread. How does the Linux kernel represent them using task_struct?',
        rubric: ['Memory address space separation', 'Context switching overhead', 'clone() system call flags', 'Shared descriptors vs private stacks'],
        hint: 'Think about how fork() and clone() manipulate the task_struct in Linux kernel memory.',
      },
      {
        question: 'What is a Deadlock? Describe the four Coffman conditions and explain how the Banker’s Algorithm prevents deadlocks.',
        rubric: ['Mutual Exclusion', 'Hold and Wait', 'No Preemption', 'Circular Wait', 'Safe state determination vector'],
        hint: 'Focus on resource allocation graphs and safe sequence verification.',
      },
      {
        question: 'How does virtual memory paging work, and what role does the Translation Lookaside Buffer (TLB) play in memory translation?',
        rubric: ['Page tables and multi-level hierarchy', 'TLB cache hit vs miss penalty', 'Page fault interrupt handler', 'Demand paging and swapping'],
        hint: 'Consider hardware MMU traversal and CR3 register state.',
      },
    ],
  },
  {
    id: 'interview-cloud-devops',
    title: 'Cloud Architecture & Kubernetes Reliability',
    category: 'Cloud Infrastructure & DevOps',
    durationMinutes: 45,
    difficulty: 'Senior Architect',
    questions: [
      {
        question: 'A critical microservice in your Kubernetes cluster is experiencing crashloop backoffs during peak traffic. Walk me through your step-by-step diagnostic process.',
        rubric: ['kubectl describe pod and exit codes', 'kubectl logs --previous', 'OOMKilled memory limits inspection', 'Liveness vs Readiness probe misconfigurations'],
        hint: 'Start with container exit status codes (137 = SIGKILL, 143 = SIGTERM).',
      },
      {
        question: 'How do you design a zero-downtime Blue/Green deployment strategy across AWS multi-region infrastructure using Terraform and Route 53?',
        rubric: ['Weighted routing policy', 'Health checking probes', 'Database schema migration backwards compatibility', 'Instant rollback mitigation'],
        hint: 'Address stateful database migrations during rolling transitions.',
      },
    ],
  },
  {
    id: 'interview-system-design',
    title: 'High-Scale Distributed System Design',
    category: 'Distributed Systems',
    durationMinutes: 45,
    difficulty: 'Senior Architect',
    questions: [
      {
        question: 'Design a distributed rate-limiting service capable of handling 500,000 requests per second with sub-5ms latency.',
        rubric: ['Token Bucket or Sliding Window algorithm', 'Redis Cluster with Lua script atomicity', 'Local memory caching tier with eviction', 'Graceful degradation via HTTP 429'],
        hint: 'Evaluate atomic counter operations vs distributed locks.',
      },
    ],
  },
];

export const MockInterviewPage: React.FC = () => {
  const { setActiveNavTab } = useApp();
  const [selectedScenarioId, setSelectedScenarioId] = useState(INTERVIEW_SCENARIOS[0].id);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [userResponse, setUserResponse] = useState('');
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<number, string>>({});
  const [isCompleted, setIsCompleted] = useState(false);

  const scenario = INTERVIEW_SCENARIOS.find((s) => s.id === selectedScenarioId) || INTERVIEW_SCENARIOS[0];
  const currentQ = scenario.questions[activeQuestionIdx] || scenario.questions[0];

  const handleSaveAnswer = () => {
    if (!userResponse.trim()) return;
    setSubmittedAnswers((prev) => ({
      ...prev,
      [activeQuestionIdx]: userResponse,
    }));
    setUserResponse('');
    if (activeQuestionIdx < scenario.questions.length - 1) {
      setActiveQuestionIdx((prev) => prev + 1);
    } else {
      setIsCompleted(true);
    }
  };

  const handleReset = () => {
    setSubmittedAnswers({});
    setUserResponse('');
    setActiveQuestionIdx(0);
    setIsCompleted(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-2">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-indigo-950 text-white p-8 sm:p-10 rounded-3xl border border-slate-800 shadow-md">
        <div className="max-w-2xl space-y-3">
          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30">
            Priority 8: Technical Mock Interviews
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Mock Technical Interview Simulator
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Practice real technical interview rounds designed by lead engineering architects. Tackle deep architectural questions, test your knowledge under timed conditions, and review professional evaluation rubrics.
          </p>
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {INTERVIEW_SCENARIOS.map((s) => (
          <button
            key={s.id}
            onClick={() => {
              setSelectedScenarioId(s.id);
              handleReset();
            }}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              s.id === selectedScenarioId
                ? 'bg-blue-50 border-blue-400 text-blue-900 shadow-xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block mb-1">
              {s.difficulty} &bull; {s.durationMinutes} mins
            </span>
            <h4 className="text-xs font-bold leading-snug">{s.title}</h4>
            <p className="text-[10px] text-slate-500 mt-1">{s.questions.length} Scenario Questions</p>
          </button>
        ))}
      </div>

      {/* Main Interview Panel */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
        {!isCompleted ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                {scenario.category}
              </span>
              <span className="text-xs font-bold text-slate-500 font-mono">
                Question {activeQuestionIdx + 1} of {scenario.questions.length}
              </span>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Technical Interviewer Scenario:
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                "{currentQ.question}"
              </h3>
            </div>

            {/* Hint Accordion */}
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Architectural Hint &amp; Angle:</span>
              </p>
              <p className="text-amber-800 text-[11px] leading-relaxed">{currentQ.hint}</p>
            </div>

            {/* Answer Input */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Your Technical Explanation &amp; Solution:
              </label>
              <textarea
                rows={6}
                value={userResponse}
                onChange={(e) => setUserResponse(e.target.value)}
                placeholder="Structure your answer clearly: 1. Core concept definition, 2. Kernel/System mechanism, 3. Real-world failure mode or architecture pattern..."
                className="w-full p-4 text-xs sm:text-sm rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>

            {/* Evaluation Rubric Reference */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <span className="font-bold text-slate-800 text-[11px] block">
                Key Concepts Looked For By Interviewer:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {currentQ.rubric.map((r, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-slate-600 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Question */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="text-xs text-slate-500 font-bold hover:underline"
              >
                Reset Interview
              </button>
              <button
                type="button"
                disabled={!userResponse.trim()}
                onClick={handleSaveAnswer}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
              >
                <span>{activeQuestionIdx < scenario.questions.length - 1 ? 'Save & Next Question' : 'Complete Interview'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Interview Complete View */
          <div className="text-center py-6 space-y-6 animate-in fade-in">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <Award className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
                Mock Interview Completed
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                {scenario.title}
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                All {scenario.questions.length} scenario answers successfully recorded. Review your responses against the senior interviewer rubric below.
              </p>
            </div>

            <div className="space-y-4 text-left">
              {scenario.questions.map((q, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <p className="font-bold text-slate-900">Question {idx + 1}: {q.question}</p>
                  <p className="text-slate-700 bg-white p-3 rounded-xl border border-slate-200 font-mono text-[11px]">
                    <strong>Your Answer:</strong> {submittedAnswers[idx] || '(Not answered)'}
                  </p>
                  <div className="pt-1">
                    <span className="font-bold text-slate-600 text-[10px] block mb-1">Architectural Rubric Points:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {q.rubric.map((r, rIdx) => (
                        <span key={rIdx} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold">
                          ✓ {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 flex justify-center gap-3">
              <button
                onClick={handleReset}
                className="px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-all cursor-pointer"
              >
                Retake Scenario
              </button>
              <button
                onClick={() => setActiveNavTab('courses')}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Explore Related Course
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
