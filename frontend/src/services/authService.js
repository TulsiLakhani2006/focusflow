import { apiRequest } from "../lib/api";

export const registerUser = (payload) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });

export const loginUser = (payload) =>
  apiRequest("/auth/login", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });

export const logoutUser = () =>
  apiRequest("/auth/logout", {
    method: "POST",
  });

export const getProfile = () => apiRequest("/profile");

export const updateProfile = (payload) =>
  apiRequest("/profile", {
    method: "PUT",
    body: payload,
  });

export const changePassword = (payload) =>
  apiRequest("/profile/password", {
    method: "PUT",
    body: payload,
  });
