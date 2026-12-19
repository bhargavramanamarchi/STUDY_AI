import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

function readInitialUser() {
  if (typeof localStorage === "undefined") {
    return null;
  }

  try {
    const saved = localStorage.getItem("studyai_user_v1");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function readInitialToken() {
  if (typeof localStorage === "undefined") {
    return null;
  }

  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readInitialUser);
  const [token, setToken] = useState(readInitialToken);
  const [loading, setLoading] = useState(() => Boolean(readInitialToken()));

  // Verify existing token with /api/auth/me on initial mount
  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      const currentToken = readInitialToken();
      if (!currentToken) {
        if (active) {
          setLoading(false);
        }
        return;
      }

      try {
        const verifiedUser = await authService.getCurrentUser();
        if (!active) {
          return;
        }

        if (verifiedUser) {
          setUser(verifiedUser);
        } else {
          authService.logout();
          setUser(null);
          setToken(null);
        }
      } catch {
        if (active) {
          authService.logout();
          setUser(null);
          setToken(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifySession();

    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener("studyai:unauthorized", handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener("studyai:unauthorized", handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const session = await authService.login(email, password);
      setUser(session.user);
      setToken(session.token);
      return { success: true, user: session.user };
    } catch (error) {
      return {
        success: false,
        error: error?.message || "Unable to sign in.",
      };
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    try {
      const session = await authService.register(name, email, password);
      setUser(session.user);
      setToken(session.token);
      return { success: true, user: session.user };
    } catch (error) {
      return {
        success: false,
        error: error?.message || "Unable to create account.",
      };
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setToken(null);
  }, []);

  const value = {
    user,
    token,
    loading,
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
