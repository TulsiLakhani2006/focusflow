import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import {
  getTasks,
  toggleTaskStatus,
  updateTask,
  deleteTask,
} from "../services/taskService";
import {
  CheckCircle2,
  Circle,
  ListTodo,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const [editData, setEditData] = useState({
    title: "",
    description: "",
    category: "Work",
    priority: "Medium",
    dueDate: "",
  });

  useEffect(() => {
    let active = true;
    getTasks()
      .then((fetched) => {
        if (active) setTasks(fetched || []);
      })
      .catch((err) => {
        console.error("Error loading tasks:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleEdit = (task) => {
    setSelectedTask(task);
    setEditData({
      title: task.title || "",
      description: task.description || "",
      category: task.category || "Work",
      priority: task.priority || "Medium",
      dueDate: task.dueDate || "",
    });
    setShowEditModal(true);
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    if (!editData.title.trim()) {
      alert("Task title is required.");
      return;
    }

    try {
      setSaving(true);
      const updated = await updateTask(selectedTask.id, {
        ...editData,
        title: editData.title.trim(),
        description: editData.description.trim(),
        done: selectedTask.done,
      });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setShowEditModal(false);
      setSelectedTask(null);
    } catch (error) {
      console.error("Error updating task:", error);
      alert("Unable to update task.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (taskId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );
    if (!confirmed) return;

    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (error) {
      console.error("Error deleting task:", error);
      alert("Unable to delete task.");
    }
  };

  const handleToggle = async (task) => {
    try {
      const updated = await toggleTaskStatus(task.id);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (error) {
      console.error("Unable to update task:", error);
      alert("Unable to update task.");
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "Pending") return !task.done;
    if (filter === "Completed") return task.done;
    return true;
  });

  const completed = tasks.filter((task) => task.done).length;

  return (
    <div className="min-h-screen bg-[#08071C] text-white lg:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 px-5 py-8 sm:px-10">
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <ListTodo size={30} className="text-cyan-300" />
            <h1 className="text-3xl font-bold">My Tasks</h1>
          </div>
          <p className="mt-2 text-indigo-300">
            Manage your tasks stored in Spring Boot + MySQL.
          </p>
        </div>

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <p className="text-indigo-300">Total Tasks</p>
            <h2 className="mt-2 text-3xl font-bold">{tasks.length}</h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <p className="text-indigo-300">Completed</p>
            <h2 className="mt-2 text-3xl font-bold text-emerald-400">
              {completed}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <p className="text-indigo-300">Pending</p>
            <h2 className="mt-2 text-3xl font-bold text-cyan-300">
              {tasks.length - completed}
            </h2>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap gap-3">
          {["All", "Pending", "Completed"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-xl px-5 py-2 text-sm transition ${
                filter === item
                  ? "bg-indigo-600 text-white"
                  : "border border-white/10 bg-white/5 text-indigo-200 hover:bg-white/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {loading ? (
            <p className="py-10 text-center text-indigo-300">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-10 text-center">
              <ListTodo size={40} className="mx-auto mb-3 text-indigo-400" />
              <p className="text-indigo-200">No tasks found.</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 transition hover:bg-white/10"
              >
                <button
                  onClick={() => handleToggle(task)}
                  className="shrink-0"
                >
                  {task.done ? (
                    <CheckCircle2 size={23} className="text-emerald-400" />
                  ) : (
                    <Circle size={23} className="text-indigo-300" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <h3
                    className={`font-semibold ${
                      task.done ? "text-indigo-300 line-through" : "text-white"
                    }`}
                  >
                    {task.title}
                  </h3>

                  <p className="mt-1 text-sm text-indigo-300">
                    {task.description || "No description"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-lg bg-indigo-500/20 px-3 py-1 text-indigo-200">
                      {task.category}
                    </span>

                    <span className="rounded-lg bg-fuchsia-500/20 px-3 py-1 text-fuchsia-200">
                      {task.priority}
                    </span>

                    {task.dueDate && (
                      <span className="rounded-lg bg-white/10 px-3 py-1 text-indigo-200">
                        Due: {task.dueDate}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => handleEdit(task)}
                    title="Edit task"
                    className="rounded-lg bg-indigo-500/20 p-2 text-indigo-300 hover:bg-indigo-500/40"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => handleDelete(task.id)}
                    title="Delete task"
                    className="rounded-lg bg-red-500/10 p-2 text-red-400 hover:bg-red-500/25"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#151333] p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">Edit Task</h2>
                  <p className="mt-1 text-xs text-indigo-300">
                    Update your task details.
                  </p>
                </div>

                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-indigo-300 hover:text-white"
                >
                  <X size={22} />
                </button>
              </div>

              <form onSubmit={handleUpdateTask} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm text-indigo-200">
                    Task Title *
                  </label>
                  <input
                    required
                    value={editData.title}
                    onChange={(e) =>
                      setEditData({ ...editData, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-indigo-200">
                    Description
                  </label>
                  <textarea
                    rows="3"
                    value={editData.description}
                    onChange={(e) =>
                      setEditData({ ...editData, description: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-2 block text-sm text-indigo-200">
                      Category
                    </label>
                    <select
                      value={editData.category}
                      onChange={(e) =>
                        setEditData({ ...editData, category: e.target.value })
                      }
                      className="w-full rounded-xl bg-[#242044] p-3 text-white"
                    >
                      <option>Work</option>
                      <option>Personal</option>
                      <option>Learning</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-indigo-200">
                      Priority
                    </label>
                    <select
                      value={editData.priority}
                      onChange={(e) =>
                        setEditData({ ...editData, priority: e.target.value })
                      }
                      className="w-full rounded-xl bg-[#242044] p-3 text-white"
                    >
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-indigo-200">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={editData.dueDate}
                    onChange={(e) =>
                      setEditData({ ...editData, dueDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="rounded-xl border border-white/10 px-5 py-3 text-indigo-200"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 font-semibold disabled:opacity-50"
                  >
                    {saving ? "Updating..." : "Save Changes"}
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
