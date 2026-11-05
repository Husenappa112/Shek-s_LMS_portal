import React, { useState, useEffect } from 'react';
import {
  Flame,
  Star,
  Sparkles,
  Trophy,
  Shield,
  Zap,
  Crown,
  Award,
  Gem,
  Infinity,
  CheckCircle2,
  Lock,
  ArrowRight,
  RotateCcw,
  HelpCircle,
  X,
  Share2,
} from 'lucide-react';
import {
  STREAK_BADGES_CATALOG,
  DAILY_TECH_PUZZLES,
  type StreakBadge,
  type DailyTechPuzzle,
} from '../data/streakBadgesData';

interface StreakBadgesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStreak?: number;
  onStreakUpdate?: (newStreak: number) => void;
}

export const StreakBadgesModal: React.FC<StreakBadgesModalProps> = ({
  isOpen,
  onClose,
  currentStreak: initialStreakProp = 2,
  onStreakUpdate,
}) => {
  // Read persistent streak from localStorage
  const [streakDays, setStreakDays] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('sheks_lms_streak_days');
      if (saved) return Math.max(2, Number(saved));
    } catch {}
    return initialStreakProp || 2;
  });

  const [puzzleIndex, setPuzzleIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isPuzzleSubmitted, setIsPuzzleSubmitted] = useState<boolean>(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [unlockedCelebrationBadge, setUnlockedCelebrationBadge] = useState<StreakBadge | null>(null);
  const [activeTab, setActiveTab] = useState<'puzzle' | 'badges'>('badges');

  const currentPuzzle: DailyTechPuzzle = DAILY_TECH_PUZZLES[puzzleIndex % DAILY_TECH_PUZZLES.length];

  // Save streak in localStorage
  const updateStreak = (newDays: number) => {
    const clamped = Math.max(0, Math.min(500, newDays));
    setStreakDays(clamped);
    try {
      localStorage.setItem('sheks_lms_streak_days', clamped.toString());
    } catch {}
    if (onStreakUpdate) onStreakUpdate(clamped);

    // Check if new milestone was achieved
    const newlyUnlocked = STREAK_BADGES_CATALOG.find((b) => b.daysRequired === clamped);
    if (newlyUnlocked) {
      setUnlockedCelebrationBadge(newlyUnlocked);
    }
  };

  const handleOptionSelect = (optionId: string) => {
    if (isPuzzleSubmitted) return;
    setSelectedOption(optionId);
  };

  const handlePuzzleSubmit = () => {
    if (!selectedOption || isPuzzleSubmitted) return;
    const selected = currentPuzzle.options.find((o) => o.id === selectedOption);
    const correct = Boolean(selected?.isCorrect);
    setIsPuzzleSubmitted(true);
    setIsAnswerCorrect(correct);

    if (correct) {
      const nextStreak = streakDays + 1;
      updateStreak(nextStreak);
    }
  };

  const handleNextPuzzle = () => {
    setSelectedOption(null);
    setIsPuzzleSubmitted(false);
    setIsAnswerCorrect(null);
    setPuzzleIndex((prev) => (prev + 1) % DAILY_TECH_PUZZLES.length);
  };

  const renderBadgeIcon = (iconName: string, className: string = 'w-6 h-6') => {
    switch (iconName) {
      case 'flame':
        return <Flame className={className} />;
      case 'star':
        return <Star className={className} />;
      case 'sparkles':
        return <Sparkles className={className} />;
      case 'trophy':
        return <Trophy className={className} />;
      case 'shield':
        return <Shield className={className} />;
      case 'zap':
        return <Zap className={className} />;
      case 'crown':
        return <Crown className={className} />;
      case 'award':
        return <Award className={className} />;
      case 'gem':
        return <Gem className={className} />;
      case 'infinity':
        return <Infinity className={className} />;
      default:
        return <Trophy className={className} />;
    }
  };

  if (!isOpen) return null;

  // Next milestone badge
  const nextMilestone = STREAK_BADGES_CATALOG.find((b) => b.daysRequired > streakDays) || STREAK_BADGES_CATALOG[STREAK_BADGES_CATALOG.length - 1];
  const unlockedCount = STREAK_BADGES_CATALOG.filter((b) => streakDays >= b.daysRequired).length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in">
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col border border-slate-200 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-7 text-white relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 flex items-center gap-1 shadow-sm">
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  <span>LinkedIn-Style Daily Streak</span>
                </span>
                <span className="text-xs text-amber-200 font-semibold font-mono">
                  {unlockedCount} / {STREAK_BADGES_CATALOG.length} Badges Unlocked
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
                <span>Learning &amp; Puzzle Streak</span>
                <span className="text-amber-400">🔥</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg">
                Solve daily architectural puzzles, complete course units, and unlock streak badges from <strong>2-Day Consistor</strong> up to <strong>500-Day Supreme Sovereign</strong>.
              </p>
            </div>

            {/* Streak Counter Pill */}
            <div className="bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl p-4 flex items-center gap-4 shrink-0 shadow-lg">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-500/30">
                <Flame className="w-8 h-8 fill-current animate-pulse" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-amber-300">Active Streak</p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black text-white font-mono">{streakDays}</span>
                  <span className="text-xs font-bold text-slate-300">Days</span>
                </div>
                <p className="text-[10px] text-emerald-400 font-medium">Keep it going today!</p>
              </div>
            </div>
          </div>

          {/* Sub-Tab Switcher */}
          <div className="flex items-center gap-2 mt-6 pt-4 border-t border-white/10">
            <button
              onClick={() => setActiveTab('badges')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'badges'
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Streak Badges Showcase ({STREAK_BADGES_CATALOG.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('puzzle')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'puzzle'
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Today's Daily Tech Puzzle</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          {activeTab === 'badges' && (
            <div className="space-y-6">
              {/* Next Milestone Progress Bar */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl p-4.5 sm:p-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span className="text-xs font-bold text-slate-800">
                      Next Milestone: <strong className="text-amber-800">{nextMilestone.name}</strong> ({nextMilestone.daysRequired} Days)
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-700">
                    {Math.max(0, nextMilestone.daysRequired - streakDays)} days to unlock
                  </span>
                </div>
                <div className="w-full h-3 bg-amber-200/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.round((streakDays / nextMilestone.daysRequired) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              {/* Badges Grid (2 Days Consistor to 500 Days Supreme Sovereign) */}
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-blue-600" />
                  <span>Streak Badges Hall of Fame</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  {STREAK_BADGES_CATALOG.map((badge) => {
                    const isUnlocked = streakDays >= badge.daysRequired;
                    return (
                      <div
                        key={badge.id}
                        className={`p-4 rounded-2xl border transition-all relative flex flex-col justify-between ${
                          isUnlocked
                            ? `${badge.bgBadge} ${badge.borderColor} shadow-xs border-2`
                            : 'bg-slate-50 border-slate-200 text-slate-400 opacity-75'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md ${
                              isUnlocked ? `bg-gradient-to-br ${badge.gradient}` : 'bg-slate-300 text-slate-500'
                            }`}
                          >
                            {renderBadgeIcon(badge.iconName, 'w-6 h-6')}
                          </div>
                          <div className="text-right">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider font-mono ${
                                isUnlocked ? 'bg-white/80 shadow-2xs font-extrabold' : 'bg-slate-200 text-slate-500'
                              }`}
                            >
                              {badge.daysRequired} Days
                            </span>
                            <div className="mt-1">
                              {isUnlocked ? (
                                <span className="text-[10px] font-bold text-emerald-600 flex items-center justify-end gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> Unlocked
                                </span>
                              ) : (
                                <span className="text-[10px] font-semibold text-slate-500 flex items-center justify-end gap-1">
                                  <Lock className="w-3 h-3" /> Locked
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className={`font-black text-sm ${isUnlocked ? 'text-slate-900' : 'text-slate-600'}`}>
                            {badge.name}
                          </h4>
                          <p className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${badge.badgeTextColor}`}>
                            {badge.tagline}
                          </p>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed line-clamp-2">
                            {badge.description}
                          </p>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-amber-700">+{badge.rewardXp} XP</span>
                          <span className="text-slate-500 text-[10px]">{badge.tier}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Simulation Controls for Testing */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-amber-200">Interactive Streak Tester (Simulation Tools)</span>
                  </div>
                  <span className="text-[11px] text-slate-400">Jump to any milestone instantly</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    onClick={() => updateStreak(streakDays + 1)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    +1 Day ({streakDays + 1}d)
                  </button>
                  <button
                    onClick={() => updateStreak(2)}
                    className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    2 Days (Consistor)
                  </button>
                  <button
                    onClick={() => updateStreak(10)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    10 Days (Completion Star)
                  </button>
                  <button
                    onClick={() => updateStreak(20)}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    20 Days (Super Star)
                  </button>
                  <button
                    onClick={() => updateStreak(30)}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    30 Days (Champion)
                  </button>
                  <button
                    onClick={() => updateStreak(100)}
                    className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    100 Days (Centurion)
                  </button>
                  <button
                    onClick={() => updateStreak(500)}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-500 via-pink-500 to-amber-500 hover:opacity-90 text-white font-black text-xs transition-all cursor-pointer shadow-md"
                  >
                    500 Days (Supreme Sovereign)
                  </button>
                  <button
                    onClick={() => updateStreak(2)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs ml-auto transition-all cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'puzzle' && (
            <div className="space-y-6">
              {/* Daily Tech Puzzle Box */}
              <div className="bg-white rounded-2xl border-2 border-indigo-100 p-6 sm:p-7 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                      <HelpCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                        Day {currentPuzzle.dayNumber} • {currentPuzzle.category}
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-slate-900">
                        {currentPuzzle.title}
                      </h3>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                    Difficulty: {currentPuzzle.difficulty}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                  {currentPuzzle.prompt}
                </p>

                {currentPuzzle.codeSnippet && (
                  <pre className="p-3.5 rounded-xl bg-slate-900 text-amber-300 font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800">
                    {currentPuzzle.codeSnippet}
                  </pre>
                )}

                {/* Multiple Choice Options */}
                <div className="space-y-2.5">
                  {currentPuzzle.options.map((opt) => {
                    const isSelected = selectedOption === opt.id;
                    const showSuccess = isPuzzleSubmitted && opt.isCorrect;
                    const showFail = isPuzzleSubmitted && isSelected && !opt.isCorrect;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isPuzzleSubmitted}
                        onClick={() => handleOptionSelect(opt.id)}
                        className={`w-full p-3.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          showSuccess
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold shadow-xs'
                            : showFail
                            ? 'bg-rose-50 border-rose-400 text-rose-950'
                            : isSelected
                            ? 'bg-indigo-50/80 border-indigo-600 text-indigo-950 font-bold ring-2 ring-indigo-500/20'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span>{opt.text}</span>
                        {showSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback & Explanation */}
                {isPuzzleSubmitted && (
                  <div
                    className={`p-4 rounded-xl text-xs space-y-1.5 animate-in fade-in ${
                      isAnswerCorrect
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border border-rose-200 text-rose-950'
                    }`}
                  >
                    <p className="font-extrabold flex items-center gap-1.5">
                      {isAnswerCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Correct! +50 XP and +1 Day Streak recorded!</span>
                        </>
                      ) : (
                        <>
                          <RotateCcw className="w-4 h-4 text-rose-600" />
                          <span>Not quite right. Review the explanation below:</span>
                        </>
                      )}
                    </p>
                    <p className="text-[11px] leading-relaxed opacity-90">
                      {currentPuzzle.explanation}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={handleNextPuzzle}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Next Puzzle Challenge</span>
                  </button>

                  {!isPuzzleSubmitted ? (
                    <button
                      type="button"
                      disabled={!selectedOption}
                      onClick={handlePuzzleSubmit}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <span>Submit Answer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveTab('badges')}
                      className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      <span>View Unlocked Badges</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Milestone Celebration Overlay Modal */}
        {unlockedCelebrationBadge && (
          <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in zoom-in-95">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full text-center space-y-4 shadow-2xl border border-amber-300">
              <div
                className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center text-white shadow-xl bg-gradient-to-br ${unlockedCelebrationBadge.gradient}`}
              >
                {renderBadgeIcon(unlockedCelebrationBadge.iconName, 'w-10 h-10')}
              </div>
              <div>
                <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800">
                  🎉 Milestone Achieved!
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">
                  {unlockedCelebrationBadge.name}
                </h3>
                <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                  {unlockedCelebrationBadge.tagline} • {unlockedCelebrationBadge.daysRequired} Days Streak
                </p>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {unlockedCelebrationBadge.description}
                </p>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs font-bold text-amber-900 flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Bonus +{unlockedCelebrationBadge.rewardXp} XP Credited to Profile!</span>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUnlockedCelebrationBadge(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all cursor-pointer"
                >
                  Awesome, Continue!
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
