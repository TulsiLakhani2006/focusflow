import { apiRequest } from "../lib/api";

export const getTasks = () => apiRequest("/tasks");

export const addTask = (taskData) =>
  apiRequest("/tasks", {
    method: "POST",
    body: {
      title: taskData.title,
      description: taskData.description || "",
      category: taskData.category || "Work",
      priority: taskData.priority || "Medium",
      dueDate: taskData.dueDate || null,
    },
  });

export const updateTask = (taskId, taskData) =>
  apiRequest(`/tasks/${taskId}`, {
    method: "PUT",
    body: {
      title: taskData.title,
      description: taskData.description || "",
      category: taskData.category || "Work",
      priority: taskData.priority || "Medium",
      dueDate: taskData.dueDate || null,
      done: taskData.done,
    },
  });

export const deleteTask = (taskId) =>
  apiRequest(`/tasks/${taskId}`, {
    method: "DELETE",
  });

export const toggleTaskStatus = (taskId) =>
  apiRequest(`/tasks/${taskId}/toggle`, {
    method: "PATCH",
  });
