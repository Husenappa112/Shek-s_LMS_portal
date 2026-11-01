import React, { useState } from 'react';
import {
  X,
  Video,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';
import type { InterviewSchedule } from '../types';

interface MockInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  interview: InterviewSchedule | null;
  learnerName: string;
}

interface QuestionScenario {
  id: number;
  question: string;
  category: string;
  evalCriteria: string[];
}

export const MockInterviewModal: React.FC<MockInterviewModalProps> = ({
  isOpen,
  onClose,
  interview,
  learnerName,
}) => {
  if (!isOpen || !interview) return null;

  const interviewPool: QuestionScenario[] = [
    {
      id: 1,
      category: 'System Architecture & Concurrency',
      question:
        'How would you design a scalable notification service that handles 100,000 push/SMS notifications per minute during peak flash sales without dropping messages or overloading backend microservices?',
      evalCriteria: [
        'Message queue buffering (RabbitMQ / Apache Kafka)',
        'Worker autoscaling with idempotent processing',
        'Dead-letter queues (DLQ) for failed delivery retries',
        'Rate limiting & circuit breakers for external SMS gateways',
      ],
    },
    {
      id: 2,
      category: 'Cloud Infrastructure & Security',
      question:
        'Walk me through how you set up a VPC architecture on AWS with private and public subnets, NAT Gateways, and security groups for a three-tier web application.',
      evalCriteria: [
        'Public subnets for ALBs with Internet Gateway',
        'Private subnets for application workloads routed through NAT Gateways',
        'Isolated private subnets for RDS without direct internet access',
        'Strict ingress/egress security group chaining (Least Privilege)',
      ],
    },
    {
      id: 3,
      category: 'React & Frontend Performance',
      question:
        'In a complex dashboard rendering real-time streaming financial telemetry, how do you prevent UI freezing, eliminate unnecessary re-renders, and manage WebSocket subscriptions cleanly?',
      evalCriteria: [
        'WebSockets managed via singleton custom hooks with heartbeat reconnects',
        'Throttling state updates with requestAnimationFrame or Web Workers for heavy compute',
        'Virtualization (virtual lists) for high-frequency row rendering',
        'Clean cleanup handlers in useEffect to prevent memory leaks',
      ],
    },
  ];

  const [activeQIndex, setActiveQIndex] = useState(0);
  const [learnerAnswer, setLearnerAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<{
    score: number;
    strengths: string[];
    improvements: string[];
    idealAnswerSummary: string;
  } | null>(null);

  const currentQ = interviewPool[activeQIndex];

  const handleEvaluate = () => {
    if (!learnerAnswer.trim()) return;
    setIsEvaluating(true);

    setTimeout(() => {
      // Deterministic intelligent evaluator based on keywords
      const ansLower = learnerAnswer.toLowerCase();
      let matchedCount = 0;
      const strengths: string[] = [];
      const improvements: string[] = [];

      currentQ.evalCriteria.forEach((crit) => {
        const keywords = crit.toLowerCase().split(' ');
        const hasKeyword = keywords.some((kw) => kw.length > 4 && ansLower.includes(kw));
        if (hasKeyword) {
          matchedCount++;
          strengths.push(crit);
        } else {
          improvements.push(`Consider mentioning: ${crit}`);
        }
      });

      const baseScore = Math.min(10, Math.max(5, Math.round(5 + (matchedCount / currentQ.evalCriteria.length) * 5)));

      setFeedback({
        score: baseScore,
        strengths:
          strengths.length > 0
            ? strengths
            : ['Demonstrated clear communication and fundamental engineering intent.'],
        improvements:
          improvements.length > 0
            ? improvements
            : ['Very thorough! Mentioning specific SLA metrics or cost optimization would elevate this to principal level.'],
        idealAnswerSummary: `An enterprise-grade response should address ${currentQ.evalCriteria.join(
          ', '
        )}, while highlighting zero-downtime availability and cost governance.`,
      });
      setIsEvaluating(false);
    }, 1200);
  };

  const handleNextQuestion = () => {
    if (activeQIndex < interviewPool.length - 1) {
      setActiveQIndex((prev) => prev + 1);
      setLearnerAnswer('');
      setFeedback(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-purple-500/20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white">
                  SHEK's<span className="text-purple-400">LMS</span> AI Mock Interview Studio
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold border border-purple-400/30">
                  Target: {interview.companyTarget}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Role: {interview.roleTarget} · Candidate: {learnerName}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Interviewer Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-14 rounded-xl overflow-hidden border border-amber-400/40 bg-black shrink-0">
                <img
                  src="/assets/developer-shekanna.jpg"
                  alt="Interviewer Shekanna H"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">
                  Lead Evaluator
                </span>
                <h4 className="text-sm font-bold text-white">
                  Shekanna H (Principal Architect &amp; Interviewer)
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Assessing candidate for {interview.companyTarget} Technical Round
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-purple-300 bg-purple-950/60 px-3 py-1.5 rounded-xl border border-purple-500/30">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Question {activeQIndex + 1} of {interviewPool.length}</span>
            </div>
          </div>

          {/* Question Box */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
            <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
              {currentQ.category}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              "{currentQ.question}"
            </h3>
            <p className="text-xs text-slate-500">
              Provide your architectural breakdown, design trade-offs, and failure mitigations below:
            </p>
          </div>

          {/* Answer Input */}
          <div className="space-y-3">
            <div className="relative">
              <textarea
                rows={5}
                value={learnerAnswer}
                onChange={(e) => setLearnerAnswer(e.target.value)}
                placeholder="Type your technical answer here (e.g., We decouple producers and consumers using Kafka or RabbitMQ with partition keys, deploy consumer workers in an Auto Scaling Group behind ALB, enforce idempotent deduplication with Redis, and route bad messages to Dead-Letter Queues...)"
                className="w-full p-4 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-xs leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLearnerAnswer(
                      'I would architect this using an asynchronous event-driven design. First, incoming requests hit an Application Load Balancer routed to API microservices. Messages are published into Apache Kafka or RabbitMQ clusters with message partitioning. Worker consumers scale horizontally based on queue depth metrics, processing notifications with idempotent Redis key deduplication. Failed deliveries are retried 3 times with exponential backoff before being isolated into Dead-Letter Queues (DLQ). External SMS gateways are protected with circuit breakers (Resilience4j).'
                    )
                  }
                  className="text-[11px] font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg border border-purple-200 transition-colors"
                >
                  💡 Load Sample Senior Architect Response
                </button>
              </div>

              <button
                disabled={!learnerAnswer.trim() || isEvaluating}
                onClick={handleEvaluate}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isEvaluating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>AI Evaluator Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Evaluate with AI Interviewer</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* AI Feedback Analysis */}
          {feedback && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                    {feedback.score}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Technical Assessment Score: {feedback.score}/10
                    </h4>
                    <p className="text-[11px] text-slate-500">Evaluated against {interview.companyTarget} standards</p>
                  </div>
                </div>

                {activeQIndex < interviewPool.length - 1 && (
                  <button
                    onClick={handleNextQuestion}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors"
                  >
                    <span>Next Question</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 space-y-1.5">
                  <p className="font-bold flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Demonstrated Strengths:</span>
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-emerald-800">
                    {feedback.strengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-950 space-y-1.5">
                  <p className="font-bold flex items-center gap-1.5 text-amber-800">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Areas for Improvement:</span>
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-amber-800">
                    {feedback.improvements.map((imp, idx) => (
                      <li key={idx}>{imp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600">
                <p className="font-bold text-slate-900 mb-1">💡 Principal Architect Takeaway:</p>
                <p className="leading-relaxed">{feedback.idealAnswerSummary}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
