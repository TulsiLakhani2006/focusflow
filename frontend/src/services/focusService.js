import { apiRequest } from "../lib/api";

export const getFocusSummary = () => apiRequest("/focus-sessions");

export const createFocusSession = (payload) =>
  apiRequest("/focus-sessions", {
    method: "POST",
    body: payload,
  });
