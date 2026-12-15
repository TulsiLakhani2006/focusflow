
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";

import {
  Target,
  LayoutDashboard,
  CheckSquare,
  Timer,
  TrendingUp,
  Trophy,
  Settings,
  LogOut,
  Bell,
  Search,
  Flame,
  Clock3,
  CheckCircle2,
  Circle,
  Play,
  Pause,
  Plus,
  Zap,
} from "lucide-react";

const initialTasks = [
  { id: 1, title: "Complete project tasks", done: true, category: "Work" },
  { id: 2, title: "Review daily schedule", done: true, category: "Personal" },
  { id: 3, title: "Study new technologies", done: false, category: "Learning" },
  { id: 4, title: "Prepare tomorrow's plan", done: false, category: "Work" },
];

const weeklyData = [
  { day: "Mon", value: 65 },
  { day: "Tue", value: 85 },
  { day: "Wed", value: 45 },
  { day: "Thu", value: 90 },
  { day: "Fri", value: 70 },
  { day: "Sat", value: 55 },
  { day: "Sun", value: 80 },
];

function Sidebar({ onLogout }) {
  const [active, setActive] = useState("Dashboard");

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Tasks", icon: CheckSquare },
    { name: "Focus Timer", icon: Timer },
    { name: "My Progress", icon: TrendingUp },
    { name: "Achievements", icon: Trophy },
  ];

  return (
    <aside className="relative flex w-full flex-col overflow-hidden bg-[#0B0A2A] p-5 text-white lg:sticky lg:top-0 lg:h-screen lg:w-[250px] lg:shrink-0">
      <div className="ff-drift pointer-events-none absolute -left-20 top-20 h-64 w-64 rounded-full bg-indigo-600/40 blur-[80px]" />
      <div className="ff-grid pointer-events-none absolute inset-0" />

      <div className="relative flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-fuchsia-500">
          <Target size={23} />
        </div>
        <span className="text-2xl font-bold">FocusFlow</span>
      </div>

      <p className="relative mb-3 mt-10 text-[10px] font-semibold uppercase tracking-[2px] text-indigo-300">
        Workspace
      </p>

      <nav className="relative flex gap-2 overflow-x-auto lg:flex-col">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              onClick={() => setActive(item.name)}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                active === item.name
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-900/40"
                  : "text-indigo-200 hover:bg-white/10"
              }`}
            >
              <Icon size={18} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="relative mt-auto hidden rounded-2xl border border-white/10 bg-white/10 p-4 lg:block">
        <Zap className="mb-2 text-cyan-300" size={22} />
        <p className="text-sm font-semibold">Stay focused!</p>
        <p className="mt-1 text-xs text-indigo-200">
          Small steps lead to big achievements.
        </p>
      </div>

      <button
        onClick={onLogout}
        className="relative mt-5 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-300 transition hover:bg-red-500/10"
      >
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  const colors = {
    purple: "from-indigo-500/20 to-violet-500/10 text-indigo-300",
    cyan: "from-cyan-500/20 to-blue-500/10 text-cyan-300",
    green: "from-emerald-500/20 to-teal-500/10 text-emerald-300",
    pink: "from-fuchsia-500/20 to-pink-500/10 text-pink-300",
  };

  return (
    <div className="ff-rise rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white/10">
      <div className="flex items-center justify-between">
        <p className="text-sm text-indigo-200">{title}</p>
        <div className={`rounded-xl bg-gradient-to-br p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold text-white">{value}</h3>
      <p className="mt-1 text-xs text-indigo-300">{subtitle}</p>
    </div>
  );
}

function WeeklyChart() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">Weekly Productivity</h3>
          <p className="mt-1 text-xs text-indigo-300">
            Your focus performance this week
          </p>
        </div>
        <TrendingUp className="text-cyan-300" size={22} />
      </div>

      <div className="flex h-44 items-end justify-between gap-3">
        {weeklyData.map((item, index) => (
          <div key={item.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <div className="flex h-full w-full items-end">
              <div
                className={`w-full rounded-t-lg transition-all duration-700 ${
                  index === 3
                    ? "bg-gradient-to-t from-fuchsia-600 to-cyan-300"
                    : "bg-gradient-to-t from-indigo-700 to-indigo-400"
                }`}
                style={{ height: `${item.value}%` }}
              />
            </div>
            <span className="text-[10px] text-indigo-300">{item.day}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState(initialTasks);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  const user = auth.currentUser;
  const completed = tasks.filter((task) => task.done).length;
  const progress = Math.round((completed / tasks.length) * 100);

  useEffect(() => {
    if (!running) return;

    const interval = setInterval(() => {
      setSeconds((previous) => {
        if (previous <= 1) {
          setRunning(false);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [running]);

  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainingSeconds = String(seconds % 60).padStart(2, "0");

  const toggleTask = (id) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-[#08071C] text-white lg:flex">
      <Sidebar onLogout={handleLogout} />

      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10">
        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-indigo-300">{today}</p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Welcome back,{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">
                {user?.displayName || user?.email?.split("@")[0] || "User"}
              </span>
              !
            </h1>
            <p className="mt-2 text-sm text-indigo-200">
              Ready to make today productive?
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="rounded-xl border border-white/10 bg-white/10 p-3 text-indigo-200 hover:bg-white/15">
              <Search size={19} />
            </button>
            <button className="rounded-xl border border-white/10 bg-white/10 p-3 text-indigo-200 hover:bg-white/15">
              <Bell size={19} />
            </button>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 font-bold">
              {(user?.displayName || user?.email || "U").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Motivational banner */}
        <section className="ff-rise relative mb-7 overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-r from-indigo-700/60 via-violet-700/40 to-fuchsia-700/30 p-6">
          <div className="ff-drift pointer-events-none absolute -right-10 -top-24 h-60 w-60 rounded-full bg-fuchsia-500/30 blur-[70px]" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-cyan-200">
              <SparklesIcon />
              YOUR PRODUCTIVITY JOURNEY
            </span>
            <h2 className="mt-3 text-xl font-bold sm:text-2xl">
              Make every moment count.
            </h2>
            <p className="mt-2 text-sm text-indigo-100">
              Stay consistent, complete your tasks and achieve your goals.
            </p>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Tasks"
            value={tasks.length}
            subtitle="Tasks in your workspace"
            icon={CheckSquare}
            color="purple"
          />
          <StatCard
            title="Completed"
            value={completed}
            subtitle="Tasks completed today"
            icon={CheckCircle2}
            color="green"
          />
          <StatCard
            title="Pending"
            value={tasks.length - completed}
            subtitle="Tasks remaining"
            icon={Clock3}
            color="cyan"
          />
          <StatCard
            title="Daily Progress"
            value={`${progress}%`}
            subtitle="Your task completion"
            icon={TrendingUp}
            color="pink"
          />
        </section>

        {/* Main content */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
          {/* Tasks */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Today's Tasks</h3>
                <p className="mt-1 text-xs text-indigo-300">
                  Keep moving towards your goals
                </p>
              </div>
              <button className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold hover:bg-indigo-500">
                <Plus size={15} />
                Add Task
              </button>
            </div>

            <div className="mb-5 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-fuchsia-400 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="space-y-3">
              {tasks.map((task) => (
                <button
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-white/5 bg-white/[0.04] p-3 text-left transition hover:bg-white/10"
                >
                  {task.done ? (
                    <CheckCircle2 className="shrink-0 text-emerald-400" size={20} />
                  ) : (
                    <Circle className="shrink-0 text-indigo-300" size={20} />
                  )}

                  <span className={`flex-1 text-sm ${
                    task.done ? "text-indigo-300 line-through" : "text-white"
                  }`}>
                    {task.title}
                  </span>

                  <span className="rounded-lg bg-white/10 px-2 py-1 text-[10px] text-indigo-200">
                    {task.category}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Focus timer */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Focus Timer</h3>
                <p className="mt-1 text-xs text-indigo-300">
                  Your personal deep work session
                </p>
              </div>
              <Timer className="text-cyan-300" size={22} />
            </div>

            <div className="relative mx-auto my-7 flex h-40 w-40 items-center justify-center rounded-full border-[9px] border-indigo-500/20">
              <div className="absolute inset-0 rounded-full border-[9px] border-t-cyan-300 border-r-fuchsia-400 border-b-transparent border-l-transparent -rotate-45" />
              <div className="text-center">
                <p className="text-3xl font-bold tabular-nums">
                  {minutes}:{remainingSeconds}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-indigo-300">
                  Focus time
                </p>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <button
                onClick={() => setRunning(!running)}
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold shadow-lg shadow-indigo-900/40 hover:opacity-90"
              >
                {running ? <Pause size={17} /> : <Play size={17} />}
                {running ? "Pause" : "Start Focus"}
              </button>

              <button
                onClick={() => {
                  setRunning(false);
                  setSeconds(25 * 60);
                }}
                className="rounded-full border border-white/15 px-4 py-3 text-sm text-indigo-200 hover:bg-white/10"
              >
                Reset
              </button>
            </div>
          </div>
        </section>

        {/* Bottom section */}
        <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
          <WeeklyChart />

          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-600/20 to-fuchsia-600/10 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-400/15 p-3 text-amber-300">
                <Flame size={23} />
              </div>
              <div>
                <h3 className="font-semibold">Keep your streak alive!</h3>
                <p className="text-xs text-indigo-300">
                  Consistency creates success.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div>
                <p className="text-4xl font-bold">7 Days</p>
                <p className="mt-1 text-xs text-indigo-300">
                  Example streak display
                </p>
              </div>
              <Trophy size={55} className="text-amber-300" />
            </div>
          </div>
        </section>

        <footer className="py-7 text-center text-xs text-indigo-400">
          Made with focus. Powered by FocusFlow.
        </footer>
      </main>
    </div>
  );
}

function SparklesIcon() {
  return <Zap size={14} className="text-amber-300" />;
}
