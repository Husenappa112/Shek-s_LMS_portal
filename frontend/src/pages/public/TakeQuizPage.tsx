import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Award,
  Zap,
  BookOpen,
  Cpu,
  Cloud,
  Code,
  ShieldCheck,
} from 'lucide-react';

interface QuizQuestion {
  id: number;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const GUEST_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    category: 'Operating Systems',
    question: 'Which page replacement algorithm suffers from Belady’s Anomaly?',
    options: ['LRU (Least Recently Used)', 'FIFO (First-In, First-Out)', 'Optimal Page Replacement', 'LFU (Least Frequently Used)'],
    correctIndex: 1,
    explanation: 'FIFO can suffer from Belady’s anomaly, where increasing the number of page frames results in an increase in the number of page faults.',
  },
  {
    id: 2,
    category: 'Cloud & DevOps',
    question: 'In Kubernetes, which controller is responsible for maintaining a set of identical pods running at all times?',
    options: ['Ingress Controller', 'ReplicaSet', 'DaemonSet', 'StatefulSet'],
    correctIndex: 1,
    explanation: 'A ReplicaSet’s purpose is to maintain a stable set of replica Pods running at any given time, ensuring the specified count is always healthy.',
  },
  {
    id: 3,
    category: 'Data Structures & Algorithms',
    question: 'What is the worst-case time complexity of searching for an element in a balanced Binary Search Tree (AVL or Red-Black Tree)?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation: 'Because AVL and Red-Black trees maintain a strict height balance factor of O(log n), search, insert, and delete operations take O(log n) time in the worst case.',
  },
  {
    id: 4,
    category: 'Computer Networks',
    question: 'Which protocol is used in HTTP/3 as the transport layer mechanism replacing TCP?',
    options: ['SCTP', 'QUIC (over UDP)', 'TLS 1.3 over TCP', 'RTP'],
    correctIndex: 1,
    explanation: 'HTTP/3 uses QUIC over UDP, eliminating head-of-line blocking and providing zero-RTT connection establishment.',
  },
  {
    id: 5,
    category: 'Artificial Intelligence & LLMs',
    question: 'In Retrieval-Augmented Generation (RAG), what is the primary role of a vector database?',
    options: [
      'To fine-tune transformer model weights directly',
      'To store and quickly retrieve semantically similar document chunks using embeddings',
      'To compile Python code into machine instructions',
      'To enforce OAuth 2.0 authentication tokens',
    ],
    correctIndex: 1,
    explanation: 'Vector databases store dense vector embeddings of text chunks and perform cosine similarity search to retrieve ground-truth context for LLM generation.',
  },
  {
    id: 6,
    category: 'Quantitative Aptitude',
    question: 'A train 180 meters long is running at a speed of 54 km/h. How many seconds will it take to pass a standing person?',
    options: ['10 seconds', '12 seconds', '14 seconds', '16 seconds'],
    correctIndex: 1,
    explanation: '54 km/h = 54 * (5/18) = 15 m/s. Time to pass person = Distance / Speed = 180 / 15 = 12 seconds.',
  },
];

export const TakeQuizPage: React.FC = () => {
  const { setActiveNavTab, isLoggedIn, currentUser } = useApp();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('ALL');

  const filteredQuestions = GUEST_QUIZ_QUESTIONS.filter(
    (q) => activeCategoryFilter === 'ALL' || q.category === activeCategoryFilter
  );

  const activeQuestion = filteredQuestions[currentQuestionIndex] || filteredQuestions[0];

  const handleSelectOption = (optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: optionIndex,
    }));
  };

  const calculateScore = () => {
    let score = 0;
    filteredQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score++;
      }
    });
    return {
      correctCount: score,
      totalCount: filteredQuestions.length,
      percentage: Math.round((score / filteredQuestions.length) * 100),
      passed: (score / filteredQuestions.length) >= 0.7,
    };
  };

  const result = calculateScore();

  const resetQuiz = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
    setCurrentQuestionIndex(0);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-2">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 text-white p-8 sm:p-10 rounded-3xl border border-slate-800 shadow-md">
        <div className="max-w-2xl space-y-3">
          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
            Priority 8: Interactive Guest Learning
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Interactive Technical Assessment
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Test your knowledge across Operating Systems, Cloud &amp; DevOps, DSA, Computer Networks, and AI. Experience instant score calculation, question-by-question explanations, and official benchmark evaluation.
          </p>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'Operating Systems', 'Cloud & DevOps', 'Data Structures & Algorithms', 'Computer Networks', 'Artificial Intelligence & LLMs'].map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategoryFilter(cat);
              setCurrentQuestionIndex(0);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeCategoryFilter === cat
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Quiz Box */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
        {!isSubmitted ? (
          <div className="space-y-6">
            {/* Progress & Category Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                {activeQuestion.category}
              </span>
              <span className="text-xs font-bold text-slate-500 font-mono">
                Question {currentQuestionIndex + 1} of {filteredQuestions.length}
              </span>
            </div>

            {/* Question Text */}
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {activeQuestion.question}
            </h3>

            {/* Options List */}
            <div className="space-y-3 pt-2">
              {activeQuestion.options.map((option, optIdx) => {
                const isSelected = selectedAnswers[activeQuestion.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full p-4 rounded-2xl text-left text-xs sm:text-sm font-semibold transition-all border cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{option}</span>
                    </div>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Navigation Buttons */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                &larr; Previous
              </button>

              {currentQuestionIndex < filteredQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentQuestionIndex((prev) => Math.min(filteredQuestions.length - 1, prev + 1))}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsSubmitted(true)}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Submit Assessment</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Results View with Explanations */
          <div className="space-y-8 animate-in fade-in">
            <div className="text-center p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
                result.passed ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
              }`}>
                {result.passed ? <Award className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
              </div>

              <div>
                <span className={`text-xs font-bold uppercase tracking-widest ${
                  result.passed ? 'text-emerald-700' : 'text-amber-700'
                }`}>
                  {result.passed ? 'Assessment Passed' : 'Assessment Completed'}
                </span>
                <h2 className="text-3xl font-black text-slate-900 mt-1">
                  You scored {result.percentage}% ({result.correctCount} / {result.totalCount} correct)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {result.passed
                    ? 'Outstanding technical competence! Your score meets the 70% passing threshold.'
                    : 'Good practice attempt. Review the detailed explanations below to master the core concepts.'}
                </p>
              </div>

              <button
                onClick={resetQuiz}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Assessment</span>
              </button>
            </div>

            {/* Detailed Question Explanations */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-slate-900">Detailed Answer Review &amp; Explanations</h3>
              {filteredQuestions.map((q, idx) => {
                const userAns = selectedAnswers[q.id];
                const isCorrect = userAns === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className={`p-5 rounded-2xl border text-xs space-y-2 ${
                      isCorrect ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-slate-800">
                        {idx + 1}. {q.question}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isCorrect ? 'bg-emerald-200 text-emerald-800' : 'bg-rose-200 text-rose-800'
                      }`}>
                        {isCorrect ? 'CORRECT' : 'INCORRECT'}
                      </span>
                    </div>

                    <p className="text-slate-600">
                      <strong>Your answer:</strong>{' '}
                      {userAns !== undefined ? q.options[userAns] : 'Not answered'}
                    </p>
                    {!isCorrect && (
                      <p className="text-emerald-700">
                        <strong>Correct answer:</strong> {q.options[q.correctIndex]}
                      </p>
                    )}

                    <div className="p-3 rounded-xl bg-white/80 border border-slate-200 text-slate-700">
                      <span className="font-bold block text-[11px] mb-0.5">Explanation:</span>
                      {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Optional Registration CTA for Guests */}
            {!isLoggedIn && (
              <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-900 to-indigo-900 text-white space-y-3">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950">
                  Save Your Performance
                </span>
                <h4 className="text-lg font-bold">
                  Your practice session is complete. Create a free account to save your results and track your learning progress.
                </h4>
                <p className="text-xs text-blue-200 leading-relaxed">
                  Authenticated learners receive automated progress tracking, personalized study recommendations, official semester exams, and verifiable certificates.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setActiveNavTab('register')}
                    className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <span>Create Free Account &amp; Save Score</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
