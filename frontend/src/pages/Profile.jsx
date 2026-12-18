import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { changePassword, updateProfile } from "../services/authService";
import {
  UserCircle2,
  Briefcase,
  Clock3,
  Timer,
  ShieldCheck,
  Save,
  LogOut,
  CheckCircle2,
} from "lucide-react";

function toInputTime(value, fallback) {
  if (!value) return fallback;
  return value.slice(0, 5);
}

export default function Profile() {
  const navigate = useNavigate();
  const { user, updateUserState, logout } = useAuth();

  const [form, setForm] = useState({
    name: "",
    jobTitle: "Employee",
    department: "General",
    bio: "",
    workStartTime: "09:00",
    workEndTime: "18:00",
    dailyTargetHours: 8,
    focusDurationMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    cyclesBeforeLongBreak: 4,
    breakRemindersEnabled: true,
    soundEnabled: true,
  });

  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState("");
  const [passErr, setPassErr] = useState("");

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || "",
      jobTitle: user.jobTitle || "Employee",
      department: user.department || "General",
      bio: user.bio || "",
      workStartTime: toInputTime(user.workStartTime, "09:00"),
      workEndTime: toInputTime(user.workEndTime, "18:00"),
      dailyTargetHours: user.dailyTargetHours ?? 8,
      focusDurationMinutes: user.focusDurationMinutes ?? 25,
      shortBreakMinutes: user.shortBreakMinutes ?? 5,
      longBreakMinutes: user.longBreakMinutes ?? 15,
      cyclesBeforeLongBreak: user.cyclesBeforeLongBreak ?? 4,
      breakRemindersEnabled: user.breakRemindersEnabled ?? true,
      soundEnabled: user.soundEnabled ?? true,
    });
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");

    if (!form.name.trim()) {
      setProfileErr("Full name is required.");
      return;
    }

    try {
      setSaving(true);
      const updated = await updateProfile({
        ...form,
        name: form.name.trim(),
        dailyTargetHours: Number(form.dailyTargetHours),
        focusDurationMinutes: Number(form.focusDurationMinutes),
        shortBreakMinutes: Number(form.shortBreakMinutes),
        longBreakMinutes: Number(form.longBreakMinutes),
        cyclesBeforeLongBreak: Number(form.cyclesBeforeLongBreak),
      });
      updateUserState(updated);
      setProfileMsg("Profile and workspace preferences saved to database.");
    } catch (err) {
      setProfileErr(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPassMsg("");
    setPassErr("");

    if (passwords.newPassword.length < 6) {
      setPassErr("New password must have at least 6 characters.");
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPassErr("New passwords do not match.");
      return;
    }

    try {
      setSavingPass(true);
      await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPassMsg("Password updated successfully.");
    } catch (err) {
      setPassErr(err.message || "Unable to update password.");
    } finally {
      setSavingPass(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#08071C] text-white lg:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[2px] text-cyan-300">
              Module 1 • Authentication & Profile
            </p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Profile Management
            </h1>
            <p className="mt-1 text-sm text-indigo-200">
              Manage your account details, work shift schedule, and Focus Timer defaults.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/20"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </header>

        {/* Account Summary Banner */}
        <section className="mb-6 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-white/10 bg-gradient-to-r from-indigo-700/40 via-violet-700/30 to-fuchsia-700/20 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 text-2xl font-bold text-slate-950 shadow-lg">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold">{user?.name}</h2>
              <p className="text-sm text-indigo-200">{user?.email}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-cyan-200">
                  {user?.jobTitle || "Employee"}
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-indigo-200">
                  {user?.department || "General"}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-indigo-200">
            <p>
              Member since:{" "}
              <span className="font-semibold text-white">
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString()
                  : "Today"}
              </span>
            </p>
            <p className="mt-1">
              Shift:{" "}
              <span className="font-semibold text-cyan-300">
                {toInputTime(user?.workStartTime, "09:00")} –{" "}
                {toInputTime(user?.workEndTime, "18:00")}
              </span>{" "}
              ({user?.dailyTargetHours ?? 8}h/day)
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
          {/* Profile & Preferences Form */}
          <form
            onSubmit={handleSaveProfile}
            className="space-y-6 rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl"
          >
            <div>
              <div className="mb-4 flex items-center gap-2 text-indigo-200">
                <UserCircle2 size={20} className="text-cyan-300" />
                <h3 className="text-lg font-semibold text-white">Personal & Work Info</h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Email Address
                  </label>
                  <input
                    disabled
                    value={user?.email || ""}
                    className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-indigo-300 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Job Title
                  </label>
                  <div className="flex items-center rounded-xl border border-white/10 bg-white/5 px-3">
                    <Briefcase size={15} className="text-indigo-300" />
                    <input
                      value={form.jobTitle}
                      onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                      className="w-full bg-transparent px-2.5 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Department
                  </label>
                  <input
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs text-indigo-200">
                  Bio / Focus Goal
                </label>
                <textarea
                  rows="2"
                  placeholder="Write your role focus or daily productivity goal..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
                />
              </div>
            </div>

            <div className="border-t border-white/10 pt-5">
              <div className="mb-4 flex items-center gap-2">
                <Clock3 size={20} className="text-cyan-300" />
                <h3 className="text-lg font-semibold text-white">
                  Working Hours (Digital Clock)
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Shift Start Time
                  </label>
                  <input
                    type="time"
                    value={form.workStartTime}
                    onChange={(e) =>
                      setForm({ ...form, workStartTime: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Shift End Time
                  </label>
                  <input
                    type="time"
                    value={form.workEndTime}
                    onChange={(e) =>
                      setForm({ ...form, workEndTime: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Daily Target (Hours)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="16"
                    step="0.5"
                    value={form.dailyTargetHours}
                    onChange={(e) =>
                      setForm({ ...form, dailyTargetHours: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-5">
              <div className="mb-4 flex items-center gap-2">
                <Timer size={20} className="text-fuchsia-300" />
                <h3 className="text-lg font-semibold text-white">
                  Default Focus Timer Settings
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Focus (min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={form.focusDurationMinutes}
                    onChange={(e) =>
                      setForm({ ...form, focusDurationMinutes: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Short Break
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={form.shortBreakMinutes}
                    onChange={(e) =>
                      setForm({ ...form, shortBreakMinutes: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Long Break
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={form.longBreakMinutes}
                    onChange={(e) =>
                      setForm({ ...form, longBreakMinutes: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-indigo-200">
                    Cycles
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={form.cyclesBeforeLongBreak}
                    onChange={(e) =>
                      setForm({ ...form, cyclesBeforeLongBreak: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-6 text-sm text-indigo-100">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.breakRemindersEnabled}
                    onChange={(e) =>
                      setForm({ ...form, breakRemindersEnabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-indigo-500"
                  />
                  Enable Break Reminders
                </label>

                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.soundEnabled}
                    onChange={(e) =>
                      setForm({ ...form, soundEnabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-indigo-500"
                  />
                  Enable Sound Alerts
                </label>
              </div>
            </div>

            {profileErr && (
              <p className="rounded-xl bg-red-500/15 px-4 py-2.5 text-sm text-red-300">
                {profileErr}
              </p>
            )}

            {profileMsg && (
              <p className="flex items-center gap-2 rounded-xl bg-emerald-500/15 px-4 py-2.5 text-sm text-emerald-300">
                <CheckCircle2 size={16} />
                {profileMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-900/40 transition hover:opacity-90 disabled:opacity-60"
            >
              <Save size={16} />
              {saving ? "Saving Changes..." : "Save Profile Changes"}
            </button>
          </form>

          {/* Change Password Card */}
          <form
            onSubmit={handlePasswordChange}
            className="h-fit space-y-4 rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck size={20} className="text-emerald-300" />
              <h3 className="text-lg font-semibold text-white">Change Password</h3>
            </div>
            <p className="text-xs text-indigo-300">
              Passwords are encrypted with BCrypt and verified by Spring Security.
            </p>

            <div>
              <label className="mb-1.5 block text-xs text-indigo-200">
                Current Password
              </label>
              <input
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, currentPassword: e.target.value })
                }
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-indigo-200">
                New Password
              </label>
              <input
                type="password"
                required
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-indigo-200">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, confirmPassword: e.target.value })
                }
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
              />
            </div>

            {passErr && (
              <p className="rounded-xl bg-red-500/15 px-3.5 py-2 text-xs text-red-300">
                {passErr}
              </p>
            )}

            {passMsg && (
              <p className="rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs text-emerald-300">
                {passMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={savingPass}
              className="w-full rounded-xl border border-white/15 bg-white/10 py-3 text-sm font-semibold text-white transition hover:bg-white/15 disabled:opacity-60"
            >
              {savingPass ? "Updating Password..." : "Update Password"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
