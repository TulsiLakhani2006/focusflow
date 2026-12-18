import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import {
  addTask,
  getTasks,
  toggleTaskStatus,
} from "../services/taskService";
import { getFocusSummary } from "../services/focusService";
import {
  computeShiftProgress,
  formatMinutesToDuration,
  formatTimeShort,
} from "../utils/clockUtils";
import { playChime } from "../utils/sound";
import {
  Timer,
  TrendingUp,
  Clock3,
  CheckCircle2,
  Circle,
  Play,
  Pause,
  Plus,
  Zap,
  ArrowUpRight,
  Coffee,
  UserCircle2,
} from "lucide-react";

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

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [now, setNow] = useState(() => new Date());
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [taskError, setTaskError] = useState("");

  const [focusSummary, setFocusSummary] = useState({
    todayFocusMinutes: 0,
    todayCompletedFocusSessions: 0,
  });

  const defaultFocusSec = (user?.focusDurationMinutes ?? 25) * 60;
  const [seconds, setSeconds] = useState(defaultFocusSec);
  const [running, setRunning] = useState(false);
  const [breakNotice, setBreakNotice] = useState(false);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [savingTask, setSavingTask] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Work",
    priority: "Medium",
    dueDate: "",
  });

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      getTasks(),
      getFocusSummary().catch(() => ({
        todayFocusMinutes: 0,
        todayCompletedFocusSessions: 0,
      })),
    ])
      .then(([taskList, summary]) => {
        if (!active) return;
        setTasks(taskList || []);
        setFocusSummary(summary);
      })
      .catch((err) => {
        if (active) setTaskError(err.message || "Unable to load workspace data.");
      })
      .finally(() => {
        if (active) setLoadingTasks(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSeconds((previous) => {
        if (previous <= 1) {
          setRunning(false);
          setBreakNotice(true);
          if (user?.soundEnabled ?? true) {
            playChime("focus");
          }
          return 0;
        }
        return previous - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running, user?.soundEnabled]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormError("Task title is required.");
      return;
    }

    try {
      setSavingTask(true);
      setFormError("");
      const created = await addTask({
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
      });
      setTasks((prev) => [created, ...prev]);
      setFormData({
        title: "",
        description: "",
        category: "Work",
        priority: "Medium",
        dueDate: "",
      });
      setShowTaskModal(false);
    } catch (err) {
      setFormError(err.message || "Unable to save task.");
    } finally {
      setSavingTask(false);
    }
  };

  const toggleTask = async (task) => {
    try {
      const updated = await toggleTaskStatus(task.id);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch {
      alert("Unable to update task status.");
    }
  };

  const completed = tasks.filter((task) => task.done).length;
  const progress =
    tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  const shift = computeShiftProgress(
    now,
    user?.workStartTime || "09:00",
    user?.workEndTime || "18:00"
  );

  const liveTime = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const today = now.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainingSeconds = String(seconds % 60).padStart(2, "0");

  return (
    <div className="min-h-screen bg-[#08071C] text-white lg:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10">
        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-indigo-300">{today}</p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Welcome back,{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">
                {user?.name || "User"}
              </span>
              !
            </h1>
            <p className="mt-1 text-sm text-indigo-200">
              {user?.jobTitle || "Employee"} • {user?.department || "General"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/clock")}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 font-mono text-sm font-semibold text-cyan-200 transition hover:bg-white/15"
            >
              <Clock3 size={16} />
              {liveTime}
            </button>

            <button
              onClick={() => navigate("/profile")}
              title="Profile Management"
              className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 px-3.5 text-sm font-bold transition hover:opacity-90"
            >
              <UserCircle2 size={18} />
              <span className="hidden sm:inline">Profile</span>
            </button>
          </div>
        </header>

        {/* Core 3 Modules Overview Banner */}
        <section className="ff-rise relative mb-7 overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-r from-indigo-700/60 via-violet-700/40 to-fuchsia-700/30 p-6">
          <div className="ff-drift pointer-events-none absolute -right-10 -top-24 h-60 w-60 rounded-full bg-fuchsia-500/30 blur-[70px]" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-medium text-cyan-200">
                <Zap size={14} className="text-amber-300" />
                FOCUSFLOW PRODUCTIVITY WORKSPACE
              </span>
              <h2 className="mt-2 text-xl font-bold sm:text-2xl">
                Make every moment count.
              </h2>
              <p className="mt-1 text-sm text-indigo-100">
                Shift progress: {shift.percent}% complete ({shift.status}).
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => navigate("/clock")}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold hover:bg-white/20"
              >
                Open Digital Clock
              </button>
              <button
                onClick={() => navigate("/focus-timer")}
                className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-indigo-950 hover:bg-indigo-100"
              >
                Launch Focus Timer
              </button>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Working-Hour Progress"
            value={`${shift.percent}%`}
            subtitle={`${formatTimeShort(user?.workStartTime || "09:00")} – ${formatTimeShort(user?.workEndTime || "18:00")}`}
            icon={Clock3}
            color="cyan"
          />
          <StatCard
            title="Focus Minutes Today"
            value={`${focusSummary.todayFocusMinutes}m`}
            subtitle={`${focusSummary.todayCompletedFocusSessions} sessions completed`}
            icon={Timer}
            color="pink"
          />
          <StatCard
            title="Completed Tasks"
            value={`${completed}/${tasks.length}`}
            subtitle={`${progress}% task completion`}
            icon={CheckCircle2}
            color="green"
          />
          <StatCard
            title="Shift Remaining"
            value={formatMinutesToDuration(shift.remainingMinutes)}
            subtitle={shift.status}
            icon={TrendingUp}
            color="purple"
          />
        </section>

        {/* Digital Clock + Focus Timer + Today's Tasks */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          {/* Module 2 Card: Digital Clock & Working-Hour Progress */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Digital Clock</h3>
                <p className="mt-1 text-xs text-indigo-300">
                  Live time & working-hour progress
                </p>
              </div>
              <button
                onClick={() => navigate("/clock")}
                className="rounded-lg bg-white/10 p-2 text-cyan-300 hover:bg-white/20"
                title="Open full Digital Clock"
              >
                <ArrowUpRight size={17} />
              </button>
            </div>

            <div className="my-6 rounded-2xl border border-white/10 bg-[#0E0C2E] p-5 text-center">
              <p className="font-mono text-3xl font-bold tracking-tight text-white tabular-nums">
                {liveTime}
              </p>
              <p className="mt-2 text-xs text-indigo-300">{today}</p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-indigo-200">{shift.status}</span>
                <span className="font-bold text-cyan-300">{shift.percent}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-indigo-500 transition-all duration-700"
                  style={{ width: `${shift.percent}%` }}
                />
              </div>
              <div className="mt-3 flex justify-between text-[11px] text-indigo-300">
                <span>Elapsed: {formatMinutesToDuration(shift.elapsedMinutes)}</span>
                <span>Left: {formatMinutesToDuration(shift.remainingMinutes)}</span>
              </div>
            </div>
          </div>

          {/* Module 3 Card: Quick Focus Timer */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Focus Timer</h3>
                <p className="mt-1 text-xs text-indigo-300">
                  Quick Pomodoro session
                </p>
              </div>
              <button
                onClick={() => navigate("/focus-timer")}
                className="rounded-lg bg-white/10 p-2 text-fuchsia-300 hover:bg-white/20"
                title="Open full Focus Timer"
              >
                <ArrowUpRight size={17} />
              </button>
            </div>

            <div className="relative mx-auto my-6 flex h-36 w-36 items-center justify-center rounded-full border-[8px] border-indigo-500/20">
              <div className="absolute inset-0 -rotate-45 rounded-full border-[8px] border-t-cyan-300 border-r-fuchsia-400 border-b-transparent border-l-transparent" />
              <div className="text-center">
                <p className="text-3xl font-bold tabular-nums">
                  {minutes}:{remainingSeconds}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-indigo-300">
                  Focus
                </p>
              </div>
            </div>

            {breakNotice && (
              <div className="mb-4 flex items-center justify-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs text-emerald-300">
                <Coffee size={14} />
                Session complete! Time for a short break.
              </div>
            )}

            <div className="flex justify-center gap-2.5">
              <button
                onClick={() => {
                  setBreakNotice(false);
                  setRunning(!running);
                }}
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-semibold shadow-lg hover:opacity-90"
              >
                {running ? <Pause size={15} /> : <Play size={15} />}
                {running ? "Pause" : "Start Focus"}
              </button>

              <button
                onClick={() => {
                  setRunning(false);
                  setBreakNotice(false);
                  setSeconds(defaultFocusSec);
                }}
                className="rounded-full border border-white/15 px-4 py-2.5 text-xs text-indigo-200 hover:bg-white/10"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Tasks Card */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Today's Tasks</h3>
                <p className="mt-1 text-xs text-indigo-300">
                  Synced with MySQL
                </p>
              </div>
              <button
                onClick={() => {
                  setFormError("");
                  setShowTaskModal(true);
                }}
                className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold hover:bg-indigo-500"
              >
                <Plus size={15} />
                Add Task
              </button>
            </div>

            <div className="mb-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-fuchsia-400 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
              {loadingTasks ? (
                <p className="py-8 text-center text-xs text-indigo-300">
                  Loading tasks...
                </p>
              ) : taskError ? (
                <p className="py-8 text-center text-xs text-red-400">
                  {taskError}
                </p>
              ) : tasks.length === 0 ? (
                <p className="py-8 text-center text-xs text-indigo-300">
                  No tasks yet. Click Add Task to get started!
                </p>
              ) : (
                tasks.slice(0, 5).map((task) => (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task)}
                    className="flex w-full items-center gap-3 rounded-xl border border-white/5 bg-white/[0.04] p-3 text-left transition hover:bg-white/10"
                  >
                    {task.done ? (
                      <CheckCircle2 className="shrink-0 text-emerald-400" size={18} />
                    ) : (
                      <Circle className="shrink-0 text-indigo-300" size={18} />
                    )}
                    <span
                      className={`flex-1 truncate text-xs ${
                        task.done ? "text-indigo-300 line-through" : "text-white"
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="rounded-lg bg-white/10 px-2 py-0.5 text-[10px] text-indigo-200">
                      {task.category}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </section>

        <footer className="py-7 text-center text-xs text-indigo-400">
          FocusFlow • React + Spring Boot + MySQL
        </footer>

        {/* ADD TASK MODAL */}
        {showTaskModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#151333] p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Create New Task</h2>
                  <p className="mt-1 text-xs text-indigo-300">
                    Add a new task to your workspace.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="text-xl text-indigo-300 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddTask} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm text-indigo-200">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    placeholder="Enter task title"
                    value={formData.title}
                    required
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-indigo-200">
                    Description
                  </label>
                  <textarea
                    rows="3"
                    placeholder="Describe your task..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full resize-none rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-2 block text-sm text-indigo-200">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#242044] p-3 text-sm text-white"
                    >
                      <option value="Work">Work</option>
                      <option value="Personal">Personal</option>
                      <option value="Learning">Learning</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-indigo-200">
                      Priority
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) =>
                        setFormData({ ...formData, priority: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#242044] p-3 text-sm text-white"
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-indigo-200">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white"
                  />
                </div>

                {formError && <p className="text-sm text-red-400">{formError}</p>}

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowTaskModal(false)}
                    className="rounded-xl border border-white/10 px-5 py-3 text-sm text-indigo-200 hover:bg-white/10"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={savingTask}
                    className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {savingTask ? "Saving..." : "Save Task"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
