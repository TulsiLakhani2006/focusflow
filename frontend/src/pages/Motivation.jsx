
import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import GoalModal from "../components/GoalModal";

import {
    getDailyQuote,
    refreshQuote,
    getDailyTip,
    getGoals,
    addGoal,
    updateGoal,
    toggleGoal,
    deleteGoal
} from "../services/motivationService";

import {
    Lightbulb,
    RefreshCw,
    Quote,
    Target,
    CheckCircle2,
    Circle,
    Plus,
    Pencil,
    Trash2,
    Sparkles,
    Loader2,
    TrendingUp
} from "lucide-react";

export default function Motivation() {

    const [quote, setQuote] = useState(null);
    const [tip, setTip] = useState(null);

    const [goals, setGoals] = useState([]);

    const [loading, setLoading] = useState(true);
    const [quoteLoading, setQuoteLoading] = useState(false);
    const [error, setError] = useState("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);

    // FETCH INITIAL DATA

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [quoteData, tipData, goalsData] =
                await Promise.all([
                    getDailyQuote(),
                    getDailyTip(),
                    getGoals()
                ]);

            setQuote(quoteData);
            setTip(tipData);
            setGoals(goalsData);

        } catch (err) {
            console.error(err);

            setError(
                "Unable to load motivation data. Please check your connection and try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // REFRESH QUOTE

    const handleRefreshQuote = async () => {
        try {
            setQuoteLoading(true);

            const data = await refreshQuote();

            setQuote(data);

        } catch (err) {
            console.error("Quote refresh failed:", err);
        } finally {
            setQuoteLoading(false);
        }
    };

    // ADD GOAL

    const handleAddGoal = () => {
        setEditingGoal(null);
        setIsModalOpen(true);
    };

    // EDIT GOAL

    const handleEditGoal = (goal) => {
        setEditingGoal(goal);
        setIsModalOpen(true);
    };

    // SAVE GOAL

    const handleSaveGoal = async (goalData) => {

        if (editingGoal) {

            const updated = await updateGoal(
                editingGoal.id,
                goalData
            );

            setGoals(prev =>
                prev.map(goal =>
                    goal.id === updated.id ? updated : goal
                )
            );

        } else {

            const created = await addGoal(goalData);

            setGoals(prev => [created, ...prev]);

        }
    };

    // COMPLETE / UNCOMPLETE GOAL

    const handleToggleGoal = async (id) => {

        try {
            const updated = await toggleGoal(id);

            setGoals(prev =>
                prev.map(goal =>
                    goal.id === id ? updated : goal
                )
            );

        } catch (err) {
            console.error("Unable to update goal:", err);
        }
    };

    // DELETE GOAL

    const handleDeleteGoal = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this goal?"
        );

        if (!confirmed) return;

        try {
            await deleteGoal(id);

            setGoals(prev =>
                prev.filter(goal => goal.id !== id)
            );

        } catch (err) {
            console.error("Unable to delete goal:", err);
        }
    };

    // PROGRESS CALCULATION

    const totalGoals = goals.length;

    const completedGoals = goals.filter(
        goal => goal.completed
    ).length;

    const pendingGoals = totalGoals - completedGoals;

    const progress = totalGoals === 0
        ? 0
        : Math.round((completedGoals / totalGoals) * 100);

    const today = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950">
                <Loader2 className="animate-spin text-indigo-500" size={36} />
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-slate-950 text-white">

            <Sidebar />

            <main className="min-w-0 flex-1 px-5 py-8 md:px-8 lg:px-10">

                {/* HEADER */}

                <div className="mb-8">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-indigo-500/15 p-3 text-indigo-400">
                            <Sparkles size={25} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold md:text-3xl">
                                Motivation & Goals
                            </h1>

                            <p className="mt-1 text-sm text-slate-400">
                                Stay inspired, stay focused, and achieve more.
                            </p>
                        </div>

                    </div>

                    <p className="mt-5 text-sm text-slate-400">
                        {today}
                    </p>

                </div>

                {error && (
                    <div className="mb-6 flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                        {error}

                        <button
                            onClick={fetchData}
                            className="font-semibold underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* QUOTE AND TIP */}

                <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">

                    {/* QUOTE CARD */}

                    <section className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-600/20 via-slate-900 to-slate-900 p-6 md:p-8">

                        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl" />

                        <div className="relative">

                            <div className="mb-5 flex items-center justify-between">

                                <div className="flex items-center gap-2 text-indigo-400">
                                    <Quote size={20} />

                                    <span className="text-sm font-semibold tracking-wider">
                                        QUOTE OF THE DAY
                                    </span>
                                </div>

                                <button
                                    onClick={handleRefreshQuote}
                                    disabled={quoteLoading}
                                    title="Refresh quote"
                                    className="rounded-lg border border-indigo-400/20 p-2 text-indigo-300 transition hover:bg-indigo-500/20 disabled:opacity-50"
                                >
                                    <RefreshCw
                                        size={18}
                                        className={quoteLoading ? "animate-spin" : ""}
                                    />
                                </button>

                            </div>

                            <h2 className="text-xl font-semibold leading-relaxed md:text-2xl">
    "{quote?.quote || "Believe in yourself and keep moving forward."}"
</h2>

                            <p className="mt-5 text-sm text-indigo-300">
                                — {quote?.author || "FocusFlow"}
                            </p>

                        </div>

                    </section>

                    {/* TIP CARD */}

                    <section className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-slate-900 p-6 md:p-8">

                        <div className="mb-5 flex items-center gap-2 text-amber-400">

                            <Lightbulb size={22} />

                            <span className="text-sm font-semibold tracking-wider">
                                DAILY PRODUCTIVITY TIP
                            </span>

                        </div>

                        <h2 className="mb-4 text-xl font-bold md:text-2xl">
                            Make today count!
                        </h2>

                        <p className="text-base leading-relaxed text-slate-300">
                            {tip?.tip || "Focus on one task at a time and take regular breaks."}
                        </p>

                        <div className="mt-6 flex items-center gap-2 text-sm text-amber-400">
                            <Sparkles size={16} />
                            Small habits create big results.
                        </div>

                    </section>

                </div>

                {/* GOALS SECTION */}

                <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 md:p-7">

                    {/* GOALS HEADER */}

                    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                        <div className="flex items-center gap-3">

                            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                                <Target size={23} />
                            </div>

                            <div>
                                <h2 className="text-xl font-bold">
                                    Today's Goals
                                </h2>

                                <p className="mt-1 text-sm text-slate-400">
                                    Turn your plans into achievements.
                                </p>
                            </div>

                        </div>

                        <button
                            onClick={handleAddGoal}
                            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold transition hover:bg-indigo-500"
                        >
                            <Plus size={18} />
                            Add Goal
                        </button>

                    </div>

                    {/* PROGRESS CARD */}

                    <div className="mb-7 rounded-xl border border-slate-700/70 bg-slate-800/50 p-5">

                        <div className="mb-4 flex items-center justify-between">

                            <div>
                                <p className="text-sm text-slate-400">
                                    Daily Progress
                                </p>

                                <p className="mt-1 text-2xl font-bold">
                                    {completedGoals}
                                    <span className="text-base font-normal text-slate-500">
                                        {" "}/ {totalGoals} completed
                                    </span>
                                </p>
                            </div>

                            <div className="flex items-center gap-2 text-emerald-400">
                                <TrendingUp size={19} />

                                <span className="text-xl font-bold">
                                    {progress}%
                                </span>
                            </div>

                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-700">

                            <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-400 transition-all duration-500"
                                style={{ width: `${progress}%` }}
                            />

                        </div>

                        <div className="mt-3 flex justify-between text-xs text-slate-400">

                            <span>
                                {pendingGoals} remaining
                            </span>

                            <span>
                                {completedGoals === totalGoals && totalGoals > 0
                                    ? "All goals completed! 🎉"
                                    : "Keep going!"}
                            </span>

                        </div>

                    </div>

                    {/* GOALS LIST */}

                    <div className="space-y-3">

                        {goals.length === 0 ? (

                            <div className="rounded-xl border border-dashed border-slate-700 px-4 py-12 text-center">

                                <Target
                                    size={38}
                                    className="mx-auto mb-4 text-slate-500"
                                />

                                <h3 className="mb-2 font-semibold text-slate-300">
                                    No goals added yet
                                </h3>

                                <p className="mb-5 text-sm text-slate-500">
                                    Start your day by setting some goals.
                                </p>

                                <button
                                    onClick={handleAddGoal}
                                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold hover:bg-indigo-500"
                                >
                                    Create Your First Goal
                                </button>

                            </div>

                        ) : (

                            goals.map(goal => (

                                <div
                                    key={goal.id}
                                    className={`group flex items-center gap-3 rounded-xl border p-4 transition ${
                                        goal.completed
                                            ? "border-emerald-500/20 bg-emerald-500/5"
                                            : "border-slate-700 bg-slate-800/40 hover:border-slate-600"
                                    }`}
                                >

                                    <button
                                        onClick={() => handleToggleGoal(goal.id)}
                                        title={goal.completed ? "Mark as pending" : "Complete goal"}
                                        className="shrink-0"
                                    >
                                        {goal.completed ? (
                                            <CheckCircle2
                                                size={23}
                                                className="text-emerald-400"
                                            />
                                        ) : (
                                            <Circle
                                                size={23}
                                                className="text-slate-500 hover:text-indigo-400"
                                            />
                                        )}
                                    </button>

                                    <div className="min-w-0 flex-1">

                                        <h3 className={`break-words font-medium ${
                                            goal.completed
                                                ? "text-slate-500 line-through"
                                                : "text-slate-200"
                                        }`}>
                                            {goal.title}
                                        </h3>

                                        {goal.description && (
                                            <p className="mt-1 break-words text-sm text-slate-500">
                                                {goal.description}
                                            </p>
                                        )}

                                    </div>

                                    <div className="flex shrink-0 items-center gap-1">

                                        <button
                                            onClick={() => handleEditGoal(goal)}
                                            title="Edit goal"
                                            className="rounded-lg p-2 text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-400"
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        <button
                                            onClick={() => handleDeleteGoal(goal.id)}
                                            title="Delete goal"
                                            className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                                        >
                                            <Trash2 size={17} />
                                        </button>

                                    </div>

                                </div>

                            ))

                        )}

                    </div>

                </section>

            </main>

            {/* GOAL MODAL */}

            <GoalModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingGoal(null);
                }}
                onSave={handleSaveGoal}
                editingGoal={editingGoal}
            />

        </div>
    );
}
