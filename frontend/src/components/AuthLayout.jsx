import { useEffect, useState } from "react";
import { Target, Check, Flame, Sparkles, Timer } from "lucide-react";

const WORDS = ["Focus", "Plan", "Achieve"];
const TASKS = [
  "Design review",
  "Write sprint notes",
  "Deep work session",
  "Plan tomorrow",
];

function FocusTimerCard() {
  const [seconds, setSeconds] = useState(25 * 60);

  useEffect(() => {
    const id = setInterval(
      () => setSeconds((s) => (s <= 1 ? 25 * 60 : s - 1)),
      1000
    );
    return () => clearInterval(id);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  const C = 2 * Math.PI * 40; // circumference
  const T = C * 0.25; // ends at 75%

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl">
      {/* shine sweep */}
      <div className="ff-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <div className="relative flex items-center gap-4">
        <div className="relative h-24 w-24 shrink-0">
          <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90">
            <circle
              cx="50" cy="50" r="40"
              fill="none"
              stroke="rgba(255,255,255,0.15)"
              strokeWidth="8"
            />
            <circle
              cx="50" cy="50" r="40"
              fill="none"
              stroke="url(#ffGrad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={C}
              className="ff-ring"
              style={{ "--c": C, "--t": T }}
            />
            <defs>
              <linearGradient id="ffGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#67E8F9" />
                <stop offset="100%" stopColor="#C084FC" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold tabular-nums text-white">
              {mm}:{ss}
            </span>
            <span className="text-[9px] uppercase tracking-wider text-indigo-200">
              Focus
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <span className="ff-live h-2 w-2 rounded-full bg-emerald-400" />
            Session in progress
          </div>
          <p className="mt-1 text-sm font-semibold text-white">Deep work block</p>
          <p className="text-xs text-indigo-200">Notifications paused</p>
        </div>
      </div>
    </div>
  );
}

function TaskListCard() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setStep((s) => (s >= TASKS.length + 1 ? 0 : s + 1)),
      1300
    );
    return () => clearInterval(id);
  }, []);

  const done = Math.min(step, TASKS.length);
  const percent = Math.round((done / TASKS.length) * 100);

  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
          Today's tasks
        </p>
        <span className="text-xs font-bold tabular-nums text-white">
          {percent}%
        </span>
      </div>

      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-fuchsia-400 transition-all duration-700 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <ul className="space-y-2">
        {TASKS.map((task, i) => {
          const isDone = i < step;
          return (
            <li key={task} className="flex items-center gap-2.5">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-300 ${
                  isDone
                    ? "border-emerald-400 bg-emerald-400"
                    : "border-white/40"
                }`}
              >
                {isDone && (
                  <Check
                    key={`c-${i}-${step}`}
                    size={12}
                    strokeWidth={3}
                    className="ff-pop text-[#0B0A1F]"
                  />
                )}
              </span>
              <span
                className={`text-xs transition-all duration-300 ${
                  isDone ? "text-indigo-300 line-through" : "text-white"
                }`}
              >
                {task}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function BrandPanel() {
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setWordIndex((i) => (i + 1) % WORDS.length),
      2400
    );
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative flex flex-col overflow-hidden bg-[#0B0A2A] px-8 py-8 text-white sm:px-10 lg:px-11 lg:py-10">
      {/* Animated aurora blobs */}
      <div className="ff-drift pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-indigo-600/60 blur-[80px]" />
      <div
        className="ff-drift pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-fuchsia-600/40 blur-[90px]"
        style={{ animationDelay: "-5s" }}
      />
      <div
        className="ff-drift pointer-events-none absolute left-1/3 top-1/2 h-48 w-48 rounded-full bg-cyan-400/25 blur-[70px]"
        style={{ animationDelay: "-9s" }}
      />

      {/* Grid overlay */}
      <div className="ff-grid pointer-events-none absolute inset-0" />

      {/* Logo */}
      <div className="relative flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-fuchsia-500 shadow-lg shadow-indigo-500/40">
          <Target size={22} />
        </div>
        <span className="text-2xl font-bold tracking-tight">FocusFlow</span>
      </div>

      {/* Headline with rotating word */}
      <div className="relative mt-8">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-indigo-100 backdrop-blur">
          <Sparkles size={12} className="text-amber-300" />
          Your productivity workspace
        </div>

        <h1 className="mt-4 text-[30px] font-bold leading-[1.15] sm:text-[34px]">
          <span
            key={wordIndex}
            className="ff-rise inline-block bg-gradient-to-r from-cyan-300 via-indigo-300 to-fuchsia-300 bg-clip-text text-transparent"
          >
            {WORDS[wordIndex]}
          </span>
          <br />
          on what matters.
        </h1>

        <p className="mt-3 max-w-[330px] text-sm leading-6 text-indigo-100/80">
          Plan tasks, track focus time and build habits that last.
        </p>
      </div>

      {/* Animated cards (desktop) */}
      <div className="relative mt-7 hidden flex-1 lg:block">
        <div className="space-y-3">
          <div className="ff-float">
            <FocusTimerCard />
          </div>
          <div className="ff-float-slow" style={{ animationDelay: "-2s" }}>
            <TaskListCard />
          </div>
        </div>

        {/* Floating badges */}
        <div
          className="ff-float absolute -right-3 top-2 flex items-center gap-2 rounded-xl border border-white/20 bg-white/15 px-3 py-2 shadow-xl backdrop-blur-xl"
          style={{ animationDelay: "-1s" }}
        >
          <Flame size={16} className="text-amber-300" />
          <span className="text-xs font-semibold">7 day streak</span>
        </div>

        <div
          className="ff-float-slow absolute -left-3 bottom-8 hidden items-center gap-2 rounded-xl border border-white/20 bg-white/15 px-3 py-2 shadow-xl backdrop-blur-xl xl:flex"
          style={{ animationDelay: "-3s" }}
        >
          <Timer size={16} className="text-cyan-300" />
          <span className="text-xs font-semibold">4h 25m focused</span>
        </div>
      </div>
    </section>
  );
}

export default function AuthLayout({ children }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07061A] px-4 py-8 sm:px-6">
      <div className="absolute inset-0">
        <div className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-indigo-600/25 blur-[110px]" />
        <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-violet-600/20 blur-[110px]" />
      </div>

      <div className="relative z-10 grid w-full max-w-[1020px] overflow-hidden rounded-[28px] bg-white shadow-2xl lg:min-h-[600px] lg:grid-cols-[1.05fr_1fr]">
        <BrandPanel />

        <section className="flex items-center justify-center px-8 py-10 sm:px-12 lg:px-12">
          <div className="w-full max-w-[350px]">{children}</div>
        </section>
      </div>
    </main>
  );
}