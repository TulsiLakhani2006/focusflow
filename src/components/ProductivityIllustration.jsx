
import { CheckCircle2, Clock3, Target, TrendingUp } from "lucide-react";

export default function ProductivityIllustration() {
  return (
    <section className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-violet-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl" />

      <div className="relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-700">
            <Target size={25} />
          </div>
          <span className="text-2xl font-bold tracking-tight">FocusFlow</span>
        </div>

        <div className="mt-20 max-w-lg">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
            Work smarter. Achieve more.
          </p>
          <h1 className="text-5xl font-bold leading-tight">
            Make every
            <br />
            moment <span className="text-blue-200">count.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-blue-100">
            Organize your day, stay focused on your goals, and turn your
            productivity into meaningful progress.
          </p>
        </div>
      </div>

      {/* Productivity illustration */}
      <div className="relative z-10 mx-auto my-10 w-full max-w-lg">
        <div className="rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-100">Your productivity</p>
              <h3 className="mt-1 text-2xl font-bold">Daily overview</h3>
            </div>
            <div className="rounded-xl bg-white/15 p-3">
              <TrendingUp size={25} />
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/10 p-4">
              <Clock3 className="mb-3 text-blue-200" size={24} />
              <p className="text-2xl font-bold">04:25</p>
              <p className="mt-1 text-sm text-blue-100">Focus hours</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4">
              <CheckCircle2 className="mb-3 text-green-300" size={24} />
              <p className="text-2xl font-bold">08/10</p>
              <p className="mt-1 text-sm text-blue-100">Tasks completed</p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-white p-5 text-slate-800">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Today's progress</p>
              <span className="text-sm font-bold text-indigo-600">80%</span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-blue-500 to-violet-600" />
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle2 size={16} className="text-green-500" />
              You're making great progress!
            </div>
          </div>
        </div>
      </div>

      <p className="relative z-10 text-sm text-blue-200">
        © 2026 FocusFlow. Build better habits every day.
      </p>
    </section>
  );
}
