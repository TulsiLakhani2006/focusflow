import { useLocation, useNavigate } from "react-router-dom";
import {
  Target,
  LayoutDashboard,
  Clock3,
  Timer,
  CheckSquare,
  UserCircle2,
  LogOut,
  Zap,
  CalendarDays,
} from "lucide-react";
import { Lightbulb } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "Digital Clock", icon: Clock3, path: "/clock" },
    { name: "Focus Timer", icon: Timer, path: "/focus-timer" },
    { name: "My Tasks", icon: CheckSquare, path: "/tasks" },
    { name: "Daily Scheduler", icon: CalendarDays, path: "/scheduler" },
    {
    name: "Motivation",
    path: "/motivation",
    icon: Lightbulb
},
    { name: "Profile", icon: UserCircle2, path: "/profile" },
    
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="relative flex w-full flex-col overflow-hidden bg-[#0B0A2A] p-5 text-white lg:sticky lg:top-0 lg:h-screen lg:w-[255px] lg:shrink-0">
      <div className="ff-drift pointer-events-none absolute -left-20 top-20 h-64 w-64 rounded-full bg-indigo-600/40 blur-[80px]" />
      <div className="ff-grid pointer-events-none absolute inset-0" />

      <div
        onClick={() => navigate("/dashboard")}
        className="relative flex cursor-pointer items-center gap-3"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-fuchsia-500">
          <Target size={23} />
        </div>

        <div>
          <span className="text-xl font-bold tracking-tight">FocusFlow</span>
          <p className="text-[10px] text-indigo-300">
            Spring Boot + MySQL
          </p>
        </div>
      </div>

      <p className="relative mb-3 mt-8 text-[10px] font-semibold uppercase tracking-[2px] text-indigo-300">
        Core Modules
      </p>

      <nav className="relative flex gap-2 overflow-x-auto lg:flex-col">
        {navItems.map((item) => {
          const Icon = item.icon;

          const active =
            location.pathname === item.path ||
            location.pathname.startsWith(item.path + "/");

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                active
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
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 font-bold text-slate-950">
            {(user?.name || "U").charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {user?.name || "User"}
            </p>

            <p className="truncate text-xs text-indigo-200">
              {user?.jobTitle || "Employee"}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-cyan-200">
          <Zap size={13} />
          <span>Small steps lead to big results.</span>
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="relative mt-4 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-300 transition hover:bg-red-500/10"
      >
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}