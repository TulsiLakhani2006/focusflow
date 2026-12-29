import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  clearStoredAuth,
  getStoredToken,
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
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether an existing login session is valid
  const refreshProfile = useCallback(async () => {
    const token = getStoredToken();

    if (!token) {
      clearStoredAuth();
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const profile = await getProfile();

      setStoredAuth(token, profile);
      setUser(profile);

      return profile;
    } catch (error) {
      clearStoredAuth();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
useEffect(() => {
  // Clear previous login whenever FocusFlow starts
  clearStoredAuth();

  // Start with an unauthenticated user
  setUser(null);
  setLoading(false);
}, []);
  // Handle unauthorized requests
  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredAuth();
      setUser(null);
      setLoading(false);
    };

    window.addEventListener(
      "focusflow:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "focusflow:unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  // Login
  const login = async (credentials) => {
    const data = await loginUser(credentials);

    setStoredAuth(data.token, data.user);
    setUser(data.user);

    return data.user;
  };

  // Register
  const register = async (payload) => {
    const data = await registerUser(payload);

    setStoredAuth(data.token, data.user);
    setUser(data.user);

    return data.user;
  };

  // Logout
  const logout = async () => {
    try {
      if (getStoredToken()) {
        await logoutUser();
      }
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      clearStoredAuth();
      setUser(null);
    }
  };

  // Update profile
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