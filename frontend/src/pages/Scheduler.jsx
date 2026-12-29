
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import scheduleService from "../services/scheduleService";
import ScheduleModal from "../components/ScheduleModal";

function Scheduler() {
  const [schedules, setSchedules] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSchedules = async () => {
    try {
      setError("");

      const [allData, upcomingData] = await Promise.all([
        scheduleService.getAll(),
        scheduleService.getUpcoming(),
      ]);

      setSchedules(allData);
      setUpcoming(upcomingData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load schedules. Please check your login."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  const handleCreate = () => {
    setEditingSchedule(null);
    setIsModalOpen(true);
  };

  const handleEdit = (schedule) => {
    setEditingSchedule(schedule);
    setIsModalOpen(true);
  };

  const handleSave = async (form) => {
    if (editingSchedule) {
      await scheduleService.update(editingSchedule.id, form);
    } else {
      await scheduleService.create(form);
    }

    await loadSchedules();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this activity?")) {
      return;
    }

    try {
      await scheduleService.delete(id);
      await loadSchedules();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete activity."
      );
    }
  };

  const handleComplete = async (id) => {
    try {
      await scheduleService.updateStatus(id, "COMPLETED");
      await loadSchedules();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update status."
      );
    }
  };

  const getStatus = (schedule) => {
    if (schedule.status === "COMPLETED") return "Completed";

    const today = new Date().toLocaleDateString("en-CA");
    const now = new Date();

    const currentTime =
      `${String(now.getHours()).padStart(2, "0")}:` +
      `${String(now.getMinutes()).padStart(2, "0")}`;

    if (schedule.scheduleDate < today) return "Upcoming";

    if (schedule.scheduleDate > today) return "Upcoming";

    if (currentTime < schedule.startTime.slice(0, 5)) {
      return "Upcoming";
    }

    if (currentTime < schedule.endTime.slice(0, 5)) {
      return "In Progress";
    }

    return "Upcoming";
  };

  const statusStyle = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-500/15 text-green-400";
      case "In Progress":
        return "bg-blue-500/15 text-blue-400";
      default:
        return "bg-yellow-500/15 text-yellow-400";
    }
  };

  const categoryStyle = (category) => {
    switch (category) {
      case "WORK":
        return "bg-blue-500/15 text-blue-400";
      case "STUDY":
        return "bg-purple-500/15 text-purple-400";
      case "PERSONAL":
        return "bg-pink-500/15 text-pink-400";
      default:
        return "bg-orange-500/15 text-orange-400";
    }
  };

  const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const displayedSchedules = schedules.map((schedule) => ({
    ...schedule,
    displayStatus: getStatus(schedule),
  }));

  // Loading screen with Sidebar
  if (loading) {
    return (
      <div className="min-h-screen bg-[#08071C] text-white lg:flex">
        <Sidebar />

        <main className="min-w-0 flex-1 p-8">
          Loading schedules...
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08071C] text-white lg:flex">

      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-10">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">My Scheduler</h1>

            <p className="mt-2 text-indigo-300">
              Plan your day and stay productive.
            </p>
          </div>

          <button
            onClick={handleCreate}
            className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold hover:bg-indigo-500"
          >
            + Create Schedule
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 rounded-xl bg-red-500/10 p-4 text-red-400">
            {error}

            <button
              onClick={loadSchedules}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <p className="text-sm text-indigo-300">
              Total Activities
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {schedules.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <p className="text-sm text-indigo-300">
              Upcoming Activities
            </p>

            <h2 className="mt-2 text-3xl font-bold text-yellow-400">
              {upcoming.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <p className="text-sm text-indigo-300">
              Completed Activities
            </p>

            <h2 className="mt-2 text-3xl font-bold text-green-400">
              {schedules.filter(
                (s) => s.status === "COMPLETED"
              ).length}
            </h2>
          </div>

        </div>

        {/* Upcoming Activities */}
        <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.06] p-6">

          <h2 className="mb-5 text-xl font-bold">
            Upcoming Activities
          </h2>

          {upcoming.length === 0 ? (
            <p className="text-indigo-300">
              No upcoming activities. Create your first schedule!
            </p>
          ) : (
            <div className="space-y-3">

              {upcoming.slice(0, 5).map((schedule) => (
                <div
                  key={schedule.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/5 p-4"
                >
                  <div>
                    <p className="font-semibold">
                      {schedule.title}
                    </p>

                    <p className="mt-1 text-sm text-indigo-300">
                      {schedule.scheduleDate} ·{" "}
                      {formatTime(schedule.startTime)} -{" "}
                      {formatTime(schedule.endTime)}
                    </p>
                  </div>

                  <span className="rounded-lg bg-yellow-500/15 px-3 py-1 text-xs text-yellow-400">
                    {schedule.status === "IN_PROGRESS"
                      ? "In Progress"
                      : "Upcoming"}
                  </span>
                </div>
              ))}

            </div>
          )}
        </div>

        {/* All Activities */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6">

          <h2 className="mb-5 text-xl font-bold">
            All Activities
          </h2>

          {displayedSchedules.length === 0 ? (
            <div className="py-10 text-center">

              <p className="text-indigo-300">
                You haven't created any schedules yet.
              </p>

              <button
                onClick={handleCreate}
                className="mt-4 text-indigo-400 hover:underline"
              >
                Create your first activity
              </button>

            </div>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full min-w-[750px] text-left">

                <thead>
                  <tr className="border-b border-white/10 text-sm text-indigo-300">
                    <th className="p-3">Activity</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Time</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {displayedSchedules.map((schedule) => (
                    <tr
                      key={schedule.id}
                      className="border-b border-white/10 hover:bg-white/5"
                    >

                      <td className="p-3">
                        <p className="font-semibold">
                          {schedule.title}
                        </p>

                        <p className="max-w-[180px] truncate text-xs text-indigo-300">
                          {schedule.description}
                        </p>
                      </td>

                      <td className="p-3 text-sm text-indigo-200">
                        {schedule.scheduleDate}
                      </td>

                      <td className="p-3 text-sm text-indigo-200">
                        {formatTime(schedule.startTime)} -{" "}
                        {formatTime(schedule.endTime)}
                      </td>

                      <td className="p-3">
                        <span
                          className={`rounded-lg px-3 py-1 text-xs ${categoryStyle(schedule.category)}`}
                        >
                          {schedule.category}
                        </span>
                      </td>

                      <td className="p-3">
                        <span
                          className={`rounded-lg px-3 py-1 text-xs ${statusStyle(schedule.displayStatus)}`}
                        >
                          {schedule.displayStatus}
                        </span>
                      </td>

                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">

                          {schedule.status !== "COMPLETED" && (
                            <button
                              onClick={() =>
                                handleComplete(schedule.id)
                              }
                              title="Mark complete"
                              className="text-green-400 hover:text-green-300"
                            >
                              ✓
                            </button>
                          )}

                          <button
                            onClick={() => handleEdit(schedule)}
                            title="Edit"
                            className="text-blue-400 hover:text-blue-300"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(schedule.id)
                            }
                            title="Delete"
                            className="text-red-400 hover:text-red-300"
                          >
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}
        </div>

        {/* Schedule Modal */}
        <ScheduleModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingSchedule(null);
          }}
          onSave={handleSave}
          editingSchedule={editingSchedule}
        />

      </main>
    </div>
  );
}

export default Scheduler;
