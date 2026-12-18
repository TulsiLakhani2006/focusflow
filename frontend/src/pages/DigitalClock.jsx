import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import {
  checkInToday,
  checkOutToday,
  getTodayClockStatus,
} from "../services/clockService";
import {
  computeShiftProgress,
  formatMinutesToDuration,
  formatTimeShort,
} from "../utils/clockUtils";
import {
  Clock3,
  CalendarDays,
  Play,
  Square,
  Settings2,
  CheckCircle2,
  Globe,
  Hourglass,
} from "lucide-react";

export default function DigitalClock() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [now, setNow] = useState(() => new Date());
  const [use24Hour, setUse24Hour] = useState(false);
  const [clockData, setClockData] = useState(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await getTodayClockStatus();
        if (active) {
          setClockData(res);
          setNotes(res.notes || "");
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load workday status.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const workStart = clockData?.workStartTime || user?.workStartTime || "09:00";
  const workEnd = clockData?.workEndTime || user?.workEndTime || "18:00";
  const dailyTargetHours =
    clockData?.dailyTargetHours ?? user?.dailyTargetHours ?? 8;

  const shift = computeShiftProgress(now, workStart, workEnd);

  const formattedTime = now.toLocaleTimeString("en-US", {
    hour12: !use24Hour,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const formattedDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const computeLiveWorkedMinutes = () => {
    if (!clockData?.checkInTime) return 0;
    const start = new Date(clockData.checkInTime);
    const end = clockData.checkOutTime ? new Date(clockData.checkOutTime) : now;
    return Math.max(0, Math.floor((end.getTime() - start.getTime()) / 60000));
  };

  const liveWorkedMinutes = computeLiveWorkedMinutes();
  const targetMinutes = Math.max(60, Math.round(dailyTargetHours * 60));
  const loggedPercent = Math.min(
    100,
    Math.round((liveWorkedMinutes / targetMinutes) * 100)
  );

  const handleCheckIn = async () => {
    setError("");
    try {
      setActionLoading(true);
      const res = await checkInToday(notes);
      setClockData(res);
    } catch (err) {
      setError(err.message || "Unable to check in.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setError("");
    try {
      setActionLoading(true);
      const res = await checkOutToday(notes);
      setClockData(res);
    } catch (err) {
      setError(err.message || "Unable to check out.");
    } finally {
      setActionLoading(false);
    }
  };

  const statusBadgeColors = {
    "Before Shift": "bg-amber-400/15 text-amber-300 border-amber-400/30",
    "Shift In Progress": "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
    "Shift Completed": "bg-cyan-400/15 text-cyan-300 border-cyan-400/30",
  };

  return (
    <div className="min-h-screen bg-[#08071C] text-white lg:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[2px] text-cyan-300">
              Module 2 • Digital Clock
            </p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Live Clock & Working-Hour Progress
            </h1>
            <p className="mt-1 text-sm text-indigo-200">
              Track real-time time, date, scheduled shift progress, and daily check-ins.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setUse24Hour(!use24Hour)}
              className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-indigo-100 transition hover:bg-white/15"
            >
              {use24Hour ? "Switch to 12-Hour" : "Switch to 24-Hour"}
            </button>

            <button
              onClick={() => navigate("/profile")}
              className="flex items-center gap-2 rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-4 py-2.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
            >
              <Settings2 size={15} />
              Edit Shift Hours
            </button>
          </div>
        </header>

        {/* Hero Live Digital Clock Card */}
        <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#12103B] via-[#17134A] to-[#23154B] p-8 shadow-2xl">
          <div className="ff-drift pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-cyan-400/20 blur-[90px]" />
          <div className="ff-drift pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-[90px]" />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs text-cyan-200">
                <span className="ff-live h-2 w-2 rounded-full bg-emerald-400" />
                Live System Clock
              </div>

              <div className="font-mono text-5xl font-bold tracking-tight text-white tabular-nums sm:text-6xl lg:text-7xl">
                {formattedTime}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-indigo-200">
                <span className="flex items-center gap-2">
                  <CalendarDays size={16} className="text-cyan-300" />
                  {formattedDate}
                </span>
                <span className="flex items-center gap-2">
                  <Globe size={16} className="text-fuchsia-300" />
                  {timeZone}
                </span>
              </div>
            </div>

            <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-indigo-200">
                  Configured Work Shift
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    statusBadgeColors[shift.status]
                  }`}
                >
                  {shift.status}
                </span>
              </div>

              <p className="mt-2 text-lg font-bold text-white">
                {formatTimeShort(workStart)} — {formatTimeShort(workEnd)}
              </p>

              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-indigo-300">Shift Completion</span>
                  <span className="font-bold text-cyan-300">{shift.percent}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-indigo-400 to-fuchsia-400 transition-all duration-700"
                    style={{ width: `${shift.percent}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-white/5 p-3">
                  <p className="text-indigo-300">Elapsed</p>
                  <p className="mt-1 text-base font-bold text-white">
                    {formatMinutesToDuration(shift.elapsedMinutes)}
                  </p>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <p className="text-indigo-300">
                    {shift.status === "Before Shift" ? "Starts in" : "Remaining"}
                  </p>
                  <p className="mt-1 text-base font-bold text-white">
                    {shift.status === "Before Shift"
                      ? formatMinutesToDuration(shift.untilStartMinutes)
                      : formatMinutesToDuration(shift.remainingMinutes)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Workday Check-in & Progress Toward Daily Target */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Today's Work Check-In</h2>
                <p className="mt-1 text-xs text-indigo-300">
                  Clock in and out to record your actual working hours in MySQL.
                </p>
              </div>
              <Clock3 className="text-cyan-300" size={22} />
            </div>

            {loading ? (
              <p className="py-8 text-center text-sm text-indigo-300">
                Loading today's attendance...
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs text-indigo-300">Check-In Time</p>
                    <p className="mt-1 text-lg font-bold text-white">
                      {clockData?.checkInTime
                        ? new Date(clockData.checkInTime).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Not started"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs text-indigo-300">Check-Out Time</p>
                    <p className="mt-1 text-lg font-bold text-white">
                      {clockData?.checkOutTime
                        ? new Date(clockData.checkOutTime).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : clockData?.status === "WORKING"
                          ? "Active now"
                          : "--:--"}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Workday Note (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Working on sprint deliverables..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
                  />
                </div>

                {error && (
                  <p className="rounded-xl bg-red-500/15 px-3.5 py-2 text-xs text-red-300">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  {clockData?.status !== "WORKING" ? (
                    <button
                      onClick={handleCheckIn}
                      disabled={actionLoading}
                      className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-60"
                    >
                      <Play size={16} />
                      {clockData?.status === "COMPLETED"
                        ? "Resume Workday"
                        : "Clock In Now"}
                    </button>
                  ) : (
                    <button
                      onClick={handleCheckOut}
                      disabled={actionLoading}
                      className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                    >
                      <Square size={15} />
                      Clock Out
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Daily Target Progress</h2>
                <p className="mt-1 text-xs text-indigo-300">
                  Logged work hours vs your {dailyTargetHours}h daily goal
                </p>
              </div>
              <Hourglass className="text-fuchsia-300" size={22} />
            </div>

            <div className="mt-6 flex items-baseline justify-between">
              <div>
                <p className="text-4xl font-bold text-white">
                  {formatMinutesToDuration(liveWorkedMinutes)}
                </p>
                <p className="mt-1 text-xs text-indigo-300">
                  logged today out of {dailyTargetHours}h 00m target
                </p>
              </div>
              <span className="text-2xl font-bold text-cyan-300">
                {loggedPercent}%
              </span>
            </div>

            <div className="mt-5 h-4 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 transition-all duration-700"
                style={{ width: `${loggedPercent}%` }}
              />
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-indigo-200">
              <CheckCircle2 size={17} className="shrink-0 text-emerald-400" />
              {clockData?.status === "COMPLETED"
                ? "You have clocked out for today. Great work!"
                : clockData?.status === "WORKING"
                  ? "Your workday timer is active and syncing with your schedule."
                  : "Click 'Clock In Now' when you begin work to track logged hours."}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
