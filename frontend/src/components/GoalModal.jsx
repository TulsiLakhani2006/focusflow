
import { useEffect, useState } from "react";
import { X } from "lucide-react";

export default function GoalModal({
    isOpen,
    onClose,
    onSave,
    editingGoal
}) {

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (isOpen) {
            setTitle(editingGoal?.title || "");
            setDescription(editingGoal?.description || "");
            setError("");
        }
    }, [isOpen, editingGoal]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim()) {
            setError("Please enter a goal title.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await onSave({
                title: title.trim(),
                description: description.trim()
            });

            onClose();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save goal. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">

            <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">

                <div className="mb-6 flex items-center justify-between">

                    <h2 className="text-xl font-bold text-white">
                        {editingGoal ? "Edit Goal" : "Add Daily Goal"}
                    </h2>

                    <button
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                        type="button"
                    >
                        <X size={20} />
                    </button>

                </div>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="mb-2 block text-sm text-slate-300">
                            Goal Title *
                        </label>

                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Complete 2 DSA problems"
                            maxLength={200}
                            required
                            className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-slate-300">
                            Description
                        </label>

                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Add some details about your goal..."
                            rows={4}
                            className="w-full resize-none rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                        />
                    </div>

                    {error && (
                        <p className="text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3 pt-2">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="rounded-xl border border-slate-700 px-5 py-2.5 text-slate-300 hover:bg-slate-800"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-xl bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                        >
                            {loading
                                ? "Saving..."
                                : editingGoal
                                    ? "Update Goal"
                                    : "Add Goal"}
                        </button>

                    </div>

                </form>

            </div>
        </div>
    );
}
