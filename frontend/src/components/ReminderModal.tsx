import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Bell,
  Clock,
  Calendar,
  Volume2,
  Monitor,
  CheckCircle2,
  X,
  Sparkles,
  RefreshCw,
  Flame,
  Plus,
  Trash2,
  AlertCircle,
} from 'lucide-react';

const DAYS_OF_WEEK = [
  { key: 'Mon', label: 'Mon', short: 'M' },
  { key: 'Tue', label: 'Tue', short: 'T' },
  { key: 'Wed', label: 'Wed', short: 'W' },
  { key: 'Thu', label: 'Thu', short: 'T' },
  { key: 'Fri', label: 'Fri', short: 'F' },
  { key: 'Sat', label: 'Sat', short: 'S' },
  { key: 'Sun', label: 'Sun', short: 'S' },
];

const PRESET_TIMES = [
  { label: 'Morning (08:00)', value: '08:00' },
  { label: 'Afternoon (14:00)', value: '14:00' },
  { label: 'Evening (19:30)', value: '19:30' },
  { label: 'Night (21:00)', value: '21:00' },
];

export const ReminderModal: React.FC = () => {
  const {
    reminderModalOpen,
    setReminderModalOpen,
    reminderSettings,
    updateReminderSettings,
    playAlarmChime,
    triggerTestReminder,
    gamification,
  } = useApp();

  const [enabled, setEnabled] = useState(reminderSettings.enabled);
  const [times, setTimes] = useState<string[]>(() => {
    if (Array.isArray(reminderSettings.times) && reminderSettings.times.length > 0) {
      return reminderSettings.times;
    }
    return reminderSettings.time ? [reminderSettings.time] : [];
  });
  const [newTimeInput, setNewTimeInput] = useState<string>('08:00');
  const [days, setDays] = useState<string[]>(reminderSettings.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [channels, setChannels] = useState(reminderSettings.channels);
  const [timezone, setTimezone] = useState(reminderSettings.timezone || 'Asia/Kolkata');

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>('default');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setBrowserPermission(Notification.permission);
    }
  }, [reminderModalOpen]);

  useEffect(() => {
    setEnabled(reminderSettings.enabled);
    const existingTimes = Array.isArray(reminderSettings.times) && reminderSettings.times.length > 0
      ? reminderSettings.times
      : (reminderSettings.time ? [reminderSettings.time] : []);
    setTimes(existingTimes);
    setDays(reminderSettings.days && reminderSettings.days.length > 0 ? reminderSettings.days : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
    setChannels(reminderSettings.channels);
    setTimezone(reminderSettings.timezone || 'Asia/Kolkata');
    setErrorMsg(null);
  }, [reminderSettings, reminderModalOpen]);

  if (!reminderModalOpen) return null;

  const handleAddTime = (timeToAdd?: string) => {
    const target = (timeToAdd || newTimeInput).trim();
    if (!/^\d{1,2}:\d{2}$/.test(target)) {
      setErrorMsg('Please enter a valid 24-hour time (HH:MM).');
      return;
    }
    const formatted = target.length === 4 ? `0${target}` : target;
    if (times.includes(formatted)) {
      setErrorMsg(`Alarm time ${formatted} is already scheduled.`);
      return;
    }
    setTimes([...times, formatted].sort());
    setErrorMsg(null);
  };

  const handleRemoveTime = (timeToRemove: string) => {
    setTimes(times.filter((t) => t !== timeToRemove));
  };

  const toggleDay = (dayKey: string) => {
    if (days.includes(dayKey)) {
      if (days.length > 1) {
        setDays(days.filter((d) => d !== dayKey));
      }
    } else {
      setDays([...days, dayKey]);
    }
  };

  const setWeekdayPreset = () => {
    setDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  };

  const setAllDaysPreset = () => {
    setDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  };

  const handleRequestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        setBrowserPermission(permission);
        if (permission === 'granted') {
          setChannels((prev) => ({ ...prev, browser: true }));
        }
      } catch (e) {
        console.warn('[Notification Permission Error]', e);
      }
    }
  };

  const handleTestAlarm = async () => {
    setIsTesting(true);
    try {
      playAlarmChime();
      await triggerTestReminder();
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enabled && times.length === 0) {
      setErrorMsg('Please add at least one alarm time, or disable reminders.');
      return;
    }

    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMsg(null);

    try {
      const success = await updateReminderSettings({
        enabled,
        times,
        time: times[0] || '',
        days,
        channels,
        timezone,
      });

      if (success) {
        setSaveSuccess(true);
        setTimeout(() => {
          setSaveSuccess(false);
          setReminderModalOpen(false);
        }, 1200);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 p-6 text-slate-950 relative">
          <button
            type="button"
            onClick={() => setReminderModalOpen(false)}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center text-slate-900 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-950 text-amber-300">
              Personal Study Schedule
            </span>
            <div className="flex items-center gap-1 text-[11px] font-bold text-slate-950 bg-amber-400/50 px-2 py-0.5 rounded-full border border-amber-300">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-700" />
              <span>{gamification.currentStreak || 0} Day Streak Safeguard</span>
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-slate-950" />
            <span>Learning Reminders &amp; Alarm</span>
          </h2>
          <p className="text-xs text-slate-900/90 font-medium mt-1">
            "Don't Forget to Learn. SHEK'sLMS Reminds You." Configure your own personal study times.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-5 text-xs text-slate-700 max-h-[80vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Master Enable/Disable Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200">
            <div>
              <p className="font-bold text-slate-900 text-sm">Enable My Study Reminders</p>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Automatically alerts you on your selected schedule.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEnabled(!enabled)}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                enabled ? 'bg-amber-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                  enabled ? 'translate-x-6.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {enabled && (
            <>
              {/* User-selected Multiple Alarm Times */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-900 block flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>Your Scheduled Study Times</span>
                  </label>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {times.length} {times.length === 1 ? 'time' : 'times'} set
                  </span>
                </div>

                {/* List of Scheduled Times */}
                {times.length === 0 ? (
                  <div className="p-3 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-500 text-[11px]">
                    No alarm times scheduled yet. Select a time below and click <strong>"+ Add Alarm Time"</strong>.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {times.map((t) => (
                      <div
                        key={t}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-amber-300 font-mono font-bold text-xs shadow-xs border border-slate-800 animate-in zoom-in-95"
                      >
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>{t}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTime(t)}
                          className="w-4 h-4 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-rose-400 transition-colors ml-1 cursor-pointer"
                          title={`Delete ${t}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Time Picker and Add Button */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="time"
                    value={newTimeInput}
                    onChange={(e) => setNewTimeInput(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddTime()}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Alarm Time</span>
                  </button>
                </div>

                {/* Quick Add Presets */}
                <div className="space-y-1 pt-1">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Quick Presets</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PRESET_TIMES.map((pt) => {
                      const isAdded = times.includes(pt.value);
                      return (
                        <button
                          key={pt.value}
                          type="button"
                          onClick={() => handleAddTime(pt.value)}
                          disabled={isAdded}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all text-left flex items-center justify-between cursor-pointer ${
                            isAdded
                              ? 'bg-slate-100 text-slate-400 border-slate-200 opacity-60 cursor-default'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400 hover:bg-amber-50/50'
                          }`}
                        >
                          <span>{pt.label}</span>
                          {isAdded ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Plus className="w-3 h-3 text-slate-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Scheduled Days */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-900 block flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-amber-600" />
                    <span>Active Days of the Week</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={setWeekdayPreset}
                      className="text-[10px] text-amber-700 hover:underline font-bold cursor-pointer"
                    >
                      Mon-Fri
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={setAllDaysPreset}
                      className="text-[10px] text-amber-700 hover:underline font-bold cursor-pointer"
                    >
                      All 7 Days
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {DAYS_OF_WEEK.map((d) => {
                    const isSelected = days.includes(d.key);
                    return (
                      <button
                        key={d.key}
                        type="button"
                        onClick={() => toggleDay(d.key)}
                        className={`h-9 rounded-xl font-bold text-xs flex flex-col items-center justify-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-slate-950 text-amber-400 shadow-sm border border-slate-800'
                            : 'bg-slate-100 text-slate-400 border border-slate-200 hover:text-slate-700'
                        }`}
                        title={d.label}
                      >
                        <span>{d.short}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notification Channels */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="font-bold text-slate-900 block">
                  Delivery Channels &amp; Alarm Signals
                </label>
                <div className="space-y-2">
                  {/* Browser Notification */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="font-bold text-slate-800">Browser / OS Notifications</p>
                        <p className="text-[10px] text-slate-500">
                          {browserPermission === 'granted'
                            ? '✓ Permission granted for native OS alerts'
                            : 'Requires browser permission to alert outside tab'}
                        </p>
                      </div>
                    </div>
                    {browserPermission !== 'granted' ? (
                      <button
                        type="button"
                        onClick={handleRequestNotificationPermission}
                        className="px-2 py-1 rounded bg-blue-600 text-white font-bold text-[10px] hover:bg-blue-700 transition-all cursor-pointer shadow-2xs"
                      >
                        Enable
                      </button>
                    ) : (
                      <input
                        type="checkbox"
                        checked={channels.browser}
                        onChange={(e) => setChannels({ ...channels, browser: e.target.checked })}
                        className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                      />
                    )}
                  </div>

                  {/* In-App Toast */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-600" />
                      <div>
                        <p className="font-bold text-slate-800">In-App Banner &amp; Active Alarm Modal</p>
                        <p className="text-[10px] text-slate-500">Displays on dashboard with 1-click Snooze &amp; Start Learning</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={channels.inApp}
                      onChange={(e) => setChannels({ ...channels, inApp: e.target.checked })}
                      className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                    />
                  </div>

                  {/* Audio Chime */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-emerald-600" />
                      <div>
                        <p className="font-bold text-slate-800">Audio Synth Alarm Chime</p>
                        <p className="text-[10px] text-slate-500">Plays an audible chime sound when alarm triggers</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={channels.sound}
                      onChange={(e) => setChannels({ ...channels, sound: e.target.checked })}
                      className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Timezone */}
              <div className="space-y-1 pt-1">
                <label className="text-[11px] font-semibold text-slate-600">Local Timezone</label>
                <input
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                  placeholder="Asia/Kolkata"
                />
              </div>

              {/* Test Alarm Sound Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleTestAlarm}
                  disabled={isTesting}
                  className="w-full py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs"
                >
                  <Volume2 className="w-4 h-4 text-amber-600" />
                  <span>{isTesting ? 'Playing Alarm...' : '🔊 Test Alarm Sound & Notification Now'}</span>
                </button>
              </div>
            </>
          )}

          {/* Streak Safeguard Notice */}
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11px] space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Streak Safeguard Policy</span>
            </p>
            <p className="text-blue-800">
              Your streak increases only when you actually complete a lesson or submit a quiz. The alarm reminds you to attend your daily session on time so you never lose your progress!
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setReminderModalOpen(false)}
              className="flex-1 py-3 rounded-2xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-all cursor-pointer text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-3 rounded-2xl bg-slate-950 hover:bg-slate-900 text-amber-300 font-black shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-xs disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
                  <span>Saving to MongoDB...</span>
                </>
              ) : saveSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Settings Saved!</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>Save My Schedule</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
