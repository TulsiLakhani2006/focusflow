import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredAuth,
} from "../lib/api";
import {
  getProfile,
  loginUser,
  logoutUser,
  registerUser,
} from "../services/authService";

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const refreshProfile = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const profile = await getProfile();
      setStoredAuth(token, profile);
      setUser(profile);
      return profile;
    } catch {
      clearStoredAuth();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (getStoredToken()) {
      refreshProfile();
    } else {
      setLoading(false);
    }
  }, [refreshProfile]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredAuth();
      setUser(null);
    };
    window.addEventListener("focusflow:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("focusflow:unauthorized", handleUnauthorized);
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    setStoredAuth(data.token, data.user);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    setStoredAuth(data.token, data.user);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      if (getStoredToken()) {
        await logoutUser();
      }
    } catch {
      // Clear local session even if backend logout call fails
    } finally {
      clearStoredAuth();
      setUser(null);
    }
  };

  const updateUserState = (updatedUser) => {
    const token = getStoredToken();
    setStoredAuth(token, updatedUser);
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshProfile,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
