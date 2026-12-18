import { apiRequest } from "../lib/api";

export const getTodayClockStatus = () => apiRequest("/clock/today");

export const checkInToday = (notes = "") =>
  apiRequest("/clock/check-in", {
    method: "POST",
    body: { notes },
  });

export const checkOutToday = (notes = "") =>
  apiRequest("/clock/check-out", {
    method: "POST",
    body: { notes },
  });
