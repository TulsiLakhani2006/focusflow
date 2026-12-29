
import { apiRequest } from "../lib/api";

// Daily Motivation
export const getDailyQuote = () =>
  apiRequest("/motivation/quote");

export const refreshQuote = () =>
  apiRequest("/motivation/quote/refresh");

export const getDailyTip = () =>
  apiRequest("/motivation/tip");

// Daily Goals
export const getGoals = () =>
  apiRequest("/goals");

export const addGoal = (goalData) =>
  apiRequest("/goals", {
    method: "POST",
    body: goalData,
  });

export const updateGoal = (id, goalData) =>
  apiRequest(`/goals/${id}`, {
    method: "PUT",
    body: goalData,
  });

export const toggleGoal = (id) =>
  apiRequest(`/goals/${id}/complete`, {
    method: "PATCH",
  });

export const deleteGoal = (id) =>
  apiRequest(`/goals/${id}`, {
    method: "DELETE",
  });

export const getGoalProgress = () =>
  apiRequest("/goals/progress");
