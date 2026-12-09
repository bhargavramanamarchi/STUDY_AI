import { createContext, useContext, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

const AuthContext = createContext(null);

const USER_STORAGE_KEY = "studyai_user_v1";
const TOKEN_STORAGE_KEY = "token";

function createDemoToken(email) {
  const payload = btoa(`${email}:${Date.now()}`);
  return `studyai.demo.${payload}`;
}

function deriveNameFromEmail(email) {
  const localPart = email.split("@")[0] || "Student";
  return localPart
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage(USER_STORAGE_KEY, null);
  const [token, setToken] = useState(() => {
    try {
      return window.localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const saveSession = (sessionUser, sessionToken) => {
    setUser(sessionUser);
    setToken(sessionToken);
    try {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, sessionToken);
    } catch {
      // Ignore storage errors cleanly
    }
  };

  const login = (email, password) => {
    const trimmedEmail = typeof email === "string" ? email.trim() : "";
    const trimmedPassword = typeof password === "string" ? password.trim() : "";

    if (!trimmedEmail || !trimmedPassword) {
      return {
        success: false,
        error: "Email and password are required.",
      };
    }

    const sessionUser = {
      id: `user-${trimmedEmail.toLowerCase()}`,
      name: deriveNameFromEmail(trimmedEmail),
      email: trimmedEmail,
    };

    saveSession(sessionUser, createDemoToken(trimmedEmail));
    return { success: true, user: sessionUser };
  };

  const register = (name, email, password) => {
    const trimmedName = typeof name === "string" ? name.trim() : "";
    const trimmedEmail = typeof email === "string" ? email.trim() : "";
    const trimmedPassword = typeof password === "string" ? password.trim() : "";

    if (!trimmedName || !trimmedEmail || !trimmedPassword) {
      return {
        success: false,
        error: "Name, email, and password are required.",
      };
    }

    const sessionUser = {
      id: `user-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
    };

    saveSession(sessionUser, createDemoToken(trimmedEmail));
    return { success: true, user: sessionUser };
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    try {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage errors cleanly
    }
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
