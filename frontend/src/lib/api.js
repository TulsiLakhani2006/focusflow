const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "focusflow_token";
const USER_KEY = "focusflow_user";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredAuth(token, user) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, skipAuth = false } = options;
  const headers = {
    "Content-Type": "application/json",
  };

  const token = getStoredToken();
  if (!skipAuth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error(
        "Request timed out waiting for FocusFlow backend server (port 8081)."
      );
    }
    throw new Error(
      "Unable to reach FocusFlow backend server. Make sure Spring Boot is running on port 8081."
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuth) {
      clearStoredAuth();
      window.dispatchEvent(new Event("focusflow:unauthorized"));
    }
    const message =
      data?.message ||
      (response.status === 401
        ? "Invalid credentials or session expired."
        : "Request failed. Please try again.");
    const error = new Error(message);
    error.status = response.status;
    error.details = data?.errors || null;
    throw error;
  }

  return data;
}
