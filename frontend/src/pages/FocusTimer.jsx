import { useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { createFocusSession, getFocusSummary } from "../services/focusService";
import { playChime } from "../utils/sound";
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  CheckCircle2,
  Sparkles,
  Flame,
  SlidersHorizontal,
} from "lucide-react";

const PRESETS = {
  POMODORO: {
    name: "Pomodoro",
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
    cycles: 4,
    description: "Classic 25m focus / 5m break",
  },
  DEEP_WORK: {
    name: "Deep Work",
    focus: 50,
    shortBreak: 10,
    longBreak: 20,
    cycles: 2,
    description: "Extended 50m deep concentration",
  },
  SPRINT: {
    name: "Quick Sprint",
    focus: 15,
    shortBreak: 3,
    longBreak: 10,
    cycles: 4,
    description: "Fast 15m sprint blocks",
  },
  CUSTOM: {
    name: "Custom",
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
    cycles: 4,
    description: "Set your own focus & break lengths",
  },
};

const BREAK_TIPS = [
  "Stand up, roll your shoulders, and stretch your back for 60 seconds.",
  "Drink a glass of water and look at an object 20 feet away to rest your eyes.",
  "Take 5 deep breaths away from your keyboard to reset your focus.",
  "Walk around briefly to keep your energy and circulation up.",
];

export default function FocusTimer() {
  const { user } = useAuth();

  const [presetKey, setPresetKey] = useState("POMODORO");
  const [config, setConfig] = useState({
    focus: user?.focusDurationMinutes ?? 25,
    shortBreak: user?.shortBreakMinutes ?? 5,
    longBreak: user?.longBreakMinutes ?? 15,
    cycles: user?.cyclesBeforeLongBreak ?? 4,
  });

  const [mode, setMode] = useState("FOCUS"); // FOCUS | SHORT_BREAK | LONG_BREAK
  const [secondsLeft, setSecondsLeft] = useState(
    (user?.focusDurationMinutes ?? 25) * 60
  );
  const [running, setRunning] = useState(false);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [taskTitle, setTaskTitle] = useState("");

  const [breakRemindersEnabled, setBreakRemindersEnabled] = useState(
    user?.breakRemindersEnabled ?? true
  );
  const [soundEnabled, setSoundEnabled] = useState(user?.soundEnabled ?? true);
  const [autoStartBreak, setAutoStartBreak] = useState(false);

  const [breakReminderModal, setBreakReminderModal] = useState(null);
  const [summary, setSummary] = useState({
    todayFocusMinutes: 0,
    todayCompletedFocusSessions: 0,
    totalFocusMinutes: 0,
    totalCompletedFocusSessions: 0,
    recentSessions: [],
  });
  const [savingMsg, setSavingMsg] = useState("");
  const startedAtRef = useRef(null);

  const currentPlannedMinutes = useMemo(() => {
    if (mode === "SHORT_BREAK") return config.shortBreak;
    if (mode === "LONG_BREAK") return config.longBreak;
    return config.focus;
  }, [mode, config]);

  const totalModeSeconds = currentPlannedMinutes * 60;
  const elapsedSeconds = Math.max(0, totalModeSeconds - secondsLeft);
  const progressPercent =
    totalModeSeconds > 0
      ? Math.min(100, Math.round((elapsedSeconds / totalModeSeconds) * 100))
      : 0;

  useEffect(() => {
    let active = true;
    getFocusSummary()
      .then((res) => {
        if (active && res) setSummary(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const persistSession = async (sessionMode, plannedMin, actualSec, isCompleted) => {
    if (actualSec < 1) return;
    try {
      await createFocusSession({
        sessionType: sessionMode,
        presetName: PRESETS[presetKey].name,
        plannedMinutes: plannedMin,
        actualSeconds: actualSec,
        completed: isCompleted,
        taskTitle: taskTitle.trim() || null,
        startedAt: startedAtRef.current || undefined,
      });
      const updated = await getFocusSummary();
      setSummary(updated);
      setSavingMsg("Session saved to MySQL.");
      setTimeout(() => setSavingMsg(""), 3000);
    } catch {
      // Non-blocking error message
    }
  };

  const triggerBreakNotification = (title, body) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body });
    }
  };

  const switchMode = (nextMode, explicitMinutes, shouldRun = false) => {
    setRunning(shouldRun);
    startedAtRef.current = shouldRun
      ? new Date().toISOString().slice(0, 19)
      : null;
    setMode(nextMode);
    const mins =
      explicitMinutes ??
      (nextMode === "SHORT_BREAK"
        ? config.shortBreak
        : nextMode === "LONG_BREAK"
          ? config.longBreak
          : config.focus);
    setSecondsLeft(mins * 60);
  };

  const handleModeComplete = async () => {
    setRunning(false);
    const plannedMin = currentPlannedMinutes;
    const actualSec = plannedMin * 60;

    if (soundEnabled) {
      playChime(mode === "FOCUS" ? "focus" : "break");
    }

    await persistSession(mode, plannedMin, actualSec, true);
    startedAtRef.current = null;

    if (mode === "FOCUS") {
      const nextCompleted = completedCycles + 1;
      setCompletedCycles(nextCompleted);
      const nextBreakMode =
        nextCompleted % config.cycles === 0 ? "LONG_BREAK" : "SHORT_BREAK";
      const breakMinutes =
        nextBreakMode === "LONG_BREAK" ? config.longBreak : config.shortBreak;

      const tip = BREAK_TIPS[nextCompleted % BREAK_TIPS.length];
      if (breakRemindersEnabled) {
        triggerBreakNotification(
          "Focus Session Complete!",
          `Take a ${breakMinutes}-minute ${
            nextBreakMode === "LONG_BREAK" ? "long" : "short"
          } break. ${tip}`
        );
        setBreakReminderModal({
          type: "TAKE_BREAK",
          nextMode: nextBreakMode,
          minutes: breakMinutes,
          tip,
        });
      }

      if (autoStartBreak) {
        switchMode(nextBreakMode, breakMinutes, true);
        setBreakReminderModal(null);
      } else {
        switchMode(nextBreakMode, breakMinutes, false);
      }
    } else {
      if (breakRemindersEnabled) {
        triggerBreakNotification(
          "Break Finished!",
          "Ready to jump back into your next Focus session?"
        );
        setBreakReminderModal({
          type: "BACK_TO_WORK",
          nextMode: "FOCUS",
          minutes: config.focus,
          tip: "Pick one priority task and start your next focused block.",
        });
      }
      switchMode("FOCUS", config.focus, false);
    }
  };

  useEffect(() => {
    if (!running) return;
    if (!startedAtRef.current) {
      startedAtRef.current = new Date().toISOString().slice(0, 19);
    }

    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          handleModeComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  });

  const applyPreset = (key) => {
    setPresetKey(key);
    if (key === "CUSTOM") return;

    const p = PRESETS[key];
    const nextConfig = {
      focus: p.focus,
      shortBreak: p.shortBreak,
      longBreak: p.longBreak,
      cycles: p.cycles,
    };
    setConfig(nextConfig);
    setRunning(false);
    startedAtRef.current = null;
    setMode("FOCUS");
    setSecondsLeft(p.focus * 60);
  };

  const handleCustomConfigChange = (field, value) => {
    const num = Math.max(1, Number(value) || 1);
    const next = { ...config, [field]: num };
    setPresetKey("CUSTOM");
    setConfig(next);
    if (!running) {
      if (mode === "FOCUS" && field === "focus") setSecondsLeft(num * 60);
      if (mode === "SHORT_BREAK" && field === "shortBreak") setSecondsLeft(num * 60);
      if (mode === "LONG_BREAK" && field === "longBreak") setSecondsLeft(num * 60);
    }
  };

  const handleFinishEarly = async () => {
    if (elapsedSeconds < 5) {
      switchMode(mode);
      return;
    }
    setRunning(false);
    await persistSession(mode, currentPlannedMinutes, elapsedSeconds, false);
    startedAtRef.current = null;
    switchMode(mode);
  };

  const requestNotifications = async () => {
    if ("Notification" in window) {
      await Notification.requestPermission();
    }
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const ringRadius = 96;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset =
    ringCircumference - (progressPercent / 100) * ringCircumference;

  return (
    <div className="min-h-screen bg-[#08071C] text-white lg:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[2px] text-fuchsia-300">
              Module 3 • Focus Timer
            </p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Pomodoro & Custom Focus Sessions
            </h1>
            <p className="mt-1 text-sm text-indigo-200">
              Stay concentrated with customizable focus intervals and smart break reminders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setBreakRemindersEnabled(!breakRemindersEnabled)}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                breakRemindersEnabled
                  ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                  : "border-white/10 bg-white/5 text-indigo-300"
              }`}
            >
              {breakRemindersEnabled ? <BellRing size={15} /> : <Bell size={15} />}
              Break Reminders: {breakRemindersEnabled ? "ON" : "OFF"}
            </button>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                soundEnabled
                  ? "border-cyan-400/30 bg-cyan-500/15 text-cyan-200"
                  : "border-white/10 bg-white/5 text-indigo-300"
              }`}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              Sound: {soundEnabled ? "ON" : "OFF"}
            </button>

            {"Notification" in window && Notification.permission !== "granted" && (
              <button
                onClick={requestNotifications}
                className="rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
              >
                Enable Desktop Alerts
              </button>
            )}
          </div>
        </header>

        {/* Stats Row */}
        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <p className="text-xs text-indigo-300">Today's Focus Time</p>
            <p className="mt-2 text-3xl font-bold text-cyan-300">
              {summary.todayFocusMinutes} min
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <p className="text-xs text-indigo-300">Completed Sessions Today</p>
            <p className="mt-2 text-3xl font-bold text-emerald-300">
              {summary.todayCompletedFocusSessions}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <p className="text-xs text-indigo-300">Cycle Progress</p>
            <p className="mt-2 flex items-center gap-2 text-3xl font-bold text-amber-300">
              <Flame size={24} />
              {(completedCycles % config.cycles) + (mode === "FOCUS" ? 1 : 0)} /{" "}
              {config.cycles}
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.25fr_1fr]">
          {/* Timer Console */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl sm:p-8">
            {/* Mode Tabs */}
            <div className="flex flex-wrap justify-center gap-2">
              {[
                { key: "FOCUS", label: "Focus Session" },
                { key: "SHORT_BREAK", label: "Short Break" },
                { key: "LONG_BREAK", label: "Long Break" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => switchMode(tab.key)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    mode === tab.key
                      ? "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-lg"
                      : "border border-white/10 bg-white/5 text-indigo-200 hover:bg-white/10"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Circular Timer */}
            <div className="relative mx-auto my-8 flex h-60 w-60 items-center justify-center">
              <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
                <circle
                  cx="110"
                  cy="110"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="12"
                />
                <circle
                  cx="110"
                  cy="110"
                  r={ringRadius}
                  fill="none"
                  stroke={
                    mode === "FOCUS" ? "url(#focusGrad)" : "url(#breakGrad)"
                  }
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient id="focusGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#67E8F9" />
                    <stop offset="100%" stopColor="#E879F9" />
                  </linearGradient>
                  <linearGradient id="breakGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-5xl font-bold tracking-tight tabular-nums">
                  {mm}:{ss}
                </span>
                <span className="mt-2 text-xs font-semibold uppercase tracking-[2px] text-indigo-300">
                  {mode === "FOCUS"
                    ? `${PRESETS[presetKey].name} Focus`
                    : mode === "SHORT_BREAK"
                      ? "Short Break"
                      : "Long Break"}
                </span>
              </div>
            </div>

            {/* Session Task Label */}
            <div className="mx-auto mb-6 max-w-md">
              <input
                type="text"
                placeholder="What are you focusing on? (optional task label)"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-center text-sm text-white outline-none placeholder:text-indigo-300/60 focus:border-indigo-400"
              />
            </div>

            {/* Controls */}
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setRunning(!running)}
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-8 py-3.5 text-sm font-semibold shadow-lg shadow-indigo-900/40 transition hover:opacity-90"
              >
                {running ? <Pause size={18} /> : <Play size={18} />}
                {running ? "Pause" : "Start"}
              </button>

              <button
                onClick={() => switchMode(mode)}
                className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-3.5 text-sm text-indigo-200 transition hover:bg-white/10"
              >
                <RotateCcw size={16} />
                Reset
              </button>

              {elapsedSeconds >= 5 && (
                <button
                  onClick={handleFinishEarly}
                  className="flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-5 py-3.5 text-sm font-medium text-emerald-200 transition hover:bg-emerald-500/25"
                >
                  <CheckCircle2 size={16} />
                  Log Session
                </button>
              )}
            </div>

            {savingMsg && (
              <p className="mt-4 text-center text-xs text-emerald-300">
                {savingMsg}
              </p>
            )}
          </section>

          {/* Presets & Customizer */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl">
              <div className="mb-4 flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-cyan-300" />
                <h2 className="text-lg font-semibold">Presets & Custom Timer</h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {Object.entries(PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    onClick={() => applyPreset(key)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      presetKey === key
                        ? "border-indigo-400 bg-indigo-500/20"
                        : "border-white/10 bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <p className="text-sm font-semibold text-white">
                      {preset.name}
                    </p>
                    <p className="mt-1 text-[11px] text-indigo-300">
                      {preset.description}
                    </p>
                  </button>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] text-indigo-200">
                    Focus (m)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={config.focus}
                    onChange={(e) =>
                      handleCustomConfigChange("focus", e.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-indigo-200">
                    Short Break
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={config.shortBreak}
                    onChange={(e) =>
                      handleCustomConfigChange("shortBreak", e.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-indigo-200">
                    Long Break
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={config.longBreak}
                    onChange={(e) =>
                      handleCustomConfigChange("longBreak", e.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-indigo-200">
                    Cycles
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={config.cycles}
                    onChange={(e) =>
                      handleCustomConfigChange("cycles", e.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-indigo-200">
                <input
                  type="checkbox"
                  checked={autoStartBreak}
                  onChange={(e) => setAutoStartBreak(e.target.checked)}
                  className="h-4 w-4 accent-indigo-500"
                />
                Automatically start break when focus ends
              </label>
            </section>

            {/* Recent Focus Sessions */}
            <section className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Timer size={18} className="text-fuchsia-300" />
                  <h2 className="text-lg font-semibold">Recent Sessions</h2>
                </div>
                <span className="text-xs text-indigo-300">
                  Total: {summary.totalFocusMinutes} min
                </span>
              </div>

              {summary.recentSessions.length === 0 ? (
                <p className="py-6 text-center text-xs text-indigo-300">
                  Complete or log a session to see your history here.
                </p>
              ) : (
                <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
                  {summary.recentSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">
                          {session.taskTitle || `${session.presetName} (${session.sessionType.replace("_", " ")})`}
                        </p>
                        <p className="text-[11px] text-indigo-300">
                          {new Date(session.endedAt).toLocaleString([], {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <span className="ml-3 shrink-0 rounded-lg bg-indigo-500/20 px-2.5 py-1 font-semibold text-cyan-200">
                        {Math.max(1, Math.round(session.actualSeconds / 60))}m
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Break Reminder Modal */}
        {breakReminderModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#151336] p-7 text-center shadow-2xl">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950">
                {breakReminderModal.type === "TAKE_BREAK" ? (
                  <Coffee size={28} />
                ) : (
                  <Sparkles size={28} />
                )}
              </div>

              <h2 className="text-xl font-bold text-white">
                {breakReminderModal.type === "TAKE_BREAK"
                  ? "Time for a Break!"
                  : "Break Complete!"}
              </h2>

              <p className="mt-2 text-sm text-indigo-200">
                {breakReminderModal.tip}
              </p>

              <div className="mt-6 flex justify-center gap-3">
                <button
                  onClick={() => {
                    switchMode(
                      breakReminderModal.nextMode,
                      breakReminderModal.minutes,
                      true
                    );
                    setBreakReminderModal(null);
                  }}
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:opacity-90"
                >
                  {breakReminderModal.type === "TAKE_BREAK"
                    ? `Start ${breakReminderModal.minutes}m Break`
                    : `Start ${breakReminderModal.minutes}m Focus`}
                </button>

                <button
                  onClick={() => setBreakReminderModal(null)}
                  className="rounded-xl border border-white/15 px-4 py-2.5 text-sm text-indigo-200 hover:bg-white/10"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
