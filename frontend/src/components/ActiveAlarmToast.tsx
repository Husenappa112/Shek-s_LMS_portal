import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Bell,
  Clock,
  Flame,
  ArrowRight,
  RotateCcw,
  X,
  Sparkles,
} from 'lucide-react';

export const ActiveAlarmToast: React.FC = () => {
  const {
    activeAlarm,
    dismissActiveAlarm,
    snoozeActiveAlarm,
    setActiveNavTab,
    gamification,
  } = useApp();

  if (!activeAlarm) return null;

  const handleStartLearning = () => {
    dismissActiveAlarm();
    setActiveNavTab('portal');
  };

  const handleSnooze = async () => {
    await snoozeActiveAlarm(10);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full p-4 bg-slate-950 text-white rounded-3xl border-2 border-amber-400 shadow-2xl animate-in slide-in-from-bottom-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 text-slate-950 flex items-center justify-center shadow-lg animate-bounce">
            <Bell className="w-5 h-5 fill-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                Daily Study Alarm
              </span>
              <span className="flex items-center gap-1 text-[10px] font-bold text-amber-300">
                <Flame className="w-3 h-3 fill-amber-400 text-amber-500" />
                <span>{gamification.currentStreak || 0} Day Streak</span>
              </span>
            </div>
            <h4 className="text-sm font-black text-white mt-0.5 tracking-tight">
              {activeAlarm.title || "Don't Forget to Learn. SHEK'sLMS Reminds You."}
            </h4>
          </div>
        </div>

        <button
          type="button"
          onClick={dismissActiveAlarm}
          className="text-slate-400 hover:text-white transition-colors p-1"
          title="Dismiss alarm"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed mb-4">
        {activeAlarm.message || "Your daily scheduled study session has arrived! Spend 15 minutes today to protect your streak and advance your capstone milestone."}
      </p>

      {/* Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleSnooze}
          className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-slate-700"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
          <span>Snooze (10 mins)</span>
        </button>

        <button
          type="button"
          onClick={handleStartLearning}
          className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md shadow-amber-500/20"
        >
          <span>Start Learning</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
