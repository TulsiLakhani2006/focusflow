
import { useEffect, useState } from "react";

const initialForm = {
  title: "",
  description: "",
  scheduleDate: new Date().toLocaleDateString("en-CA"),
  startTime: "",
  endTime: "",
  category: "STUDY",
};

function ScheduleModal({ isOpen, onClose, onSave, editingSchedule }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingSchedule) {
      setForm({
        title: editingSchedule.title || "",
        description: editingSchedule.description || "",
        scheduleDate: editingSchedule.scheduleDate,
        startTime: editingSchedule.startTime?.slice(0, 5) || "",
        endTime: editingSchedule.endTime?.slice(0, 5) || "",
        category: editingSchedule.category || "STUDY",
      });
    } else {
      setForm(initialForm);
    }

    setError("");
  }, [editingSchedule, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Please enter an activity title.");
      return;
    }

    if (form.endTime <= form.startTime) {
      setError("End time must be after start time.");
      return;
    }

    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save schedule. Please try again."
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 p-6 text-white shadow-2xl">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {editingSchedule ? "Edit Activity" : "Create Schedule"}
          </h2>

          <button
            onClick={onClose}
            className="text-2xl text-slate-400 hover:text-white"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="mb-1 block text-sm text-slate-300">
              Activity Title
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. DSA Practice"
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Add activity details..."
              rows="3"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">
              Date
            </label>
            <input
              type="date"
              name="scheduleDate"
              value={form.scheduleDate}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm text-slate-300">
                Start Time
              </label>
              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">
                End Time
              </label>
              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">
              Category
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            >
              <option value="WORK">Work</option>
              <option value="STUDY">Study</option>
              <option value="PERSONAL">Personal</option>
              <option value="BREAK">Break</option>
            </select>
          </div>

          {error && (
            <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-700 px-5 py-2 hover:bg-slate-600"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-5 py-2 font-semibold hover:bg-indigo-500"
            >
              {editingSchedule ? "Update Activity" : "Create Activity"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default ScheduleModal;
