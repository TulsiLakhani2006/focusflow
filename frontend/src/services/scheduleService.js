
import { apiRequest } from "../lib/api";

const scheduleService = {
  // Get all schedules
  getAll: async () => {
    return await apiRequest("/schedules");
  },

  // Get upcoming schedules
  getUpcoming: async () => {
    return await apiRequest("/schedules/upcoming");
  },

  // Create schedule
  create: async (schedule) => {
    return await apiRequest("/schedules", {
      method: "POST",
      body: schedule,
    });
  },

  // Update schedule
  update: async (id, schedule) => {
    return await apiRequest(`/schedules/${id}`, {
      method: "PUT",
      body: schedule,
    });
  },

  // Delete schedule
  delete: async (id) => {
    return await apiRequest(`/schedules/${id}`, {
      method: "DELETE",
    });
  },

  // Update schedule status
  updateStatus: async (id, status) => {
    return await apiRequest(`/schedules/${id}/status`, {
      method: "PATCH",
      body: { status },
    });
  },
};

export default scheduleService;
