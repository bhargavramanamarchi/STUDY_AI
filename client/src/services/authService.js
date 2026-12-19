import { apiRequest } from "./api.js";

const USER_STORAGE_KEY = "studyai_user_v1";
const TOKEN_STORAGE_KEY = "token";

const delay = (ms = 250) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

function isNetworkError(error) {
  return (
    error instanceof TypeError ||
    /failed to fetch|networkerror|network request failed|load failed/i.test(
      error?.message || ""
    )
  );
}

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

function persistSession(user, token) {
  if (typeof localStorage === "undefined") {
    return;
  }

  try {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    }
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage errors cleanly
  }
}

export const authService = {
  async login(email, password) {
    const trimmedEmail = typeof email === "string" ? email.trim() : "";
    const trimmedPassword = typeof password === "string" ? password.trim() : "";

    if (!trimmedEmail || !trimmedPassword) {
      throw new Error("Email and password are required.");
    }

    try {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: { email: trimmedEmail, password: trimmedPassword },
      });
      const user = response?.data?.user ?? response?.user;
      const token = response?.data?.token ?? response?.token;
      if (user && token) {
        persistSession(user, token);
      }
      return { user, token };
    } catch (error) {
      if (!isNetworkError(error)) {
        throw error;
      }

      await delay();
      const user = {
        id: `user-${trimmedEmail.toLowerCase()}`,
        name: deriveNameFromEmail(trimmedEmail),
        email: trimmedEmail,
      };
      const token = createDemoToken(trimmedEmail);
      persistSession(user, token);
      return { user, token };
    }
  },

  async register(name, email, password) {
    const trimmedName = typeof name === "string" ? name.trim() : "";
    const trimmedEmail = typeof email === "string" ? email.trim() : "";
    const trimmedPassword = typeof password === "string" ? password.trim() : "";

    if (!trimmedName || !trimmedEmail || !trimmedPassword) {
      throw new Error("Name, email, and password are required.");
    }

    try {
      const response = await apiRequest("/auth/register", {
        method: "POST",
        body: {
          name: trimmedName,
          email: trimmedEmail,
          password: trimmedPassword,
        },
      });
      const user = response?.data?.user ?? response?.user;
      const token = response?.data?.token ?? response?.token;
      if (user && token) {
        persistSession(user, token);
      }
      return { user, token };
    } catch (error) {
      if (!isNetworkError(error)) {
        throw error;
      }

      await delay();
      const user = {
        id: `user-${Date.now()}`,
        name: trimmedName,
        email: trimmedEmail,
      };
      const token = createDemoToken(trimmedEmail);
      persistSession(user, token);
      return { user, token };
    }
  },

  async getCurrentUser() {
    const token =
      typeof localStorage !== "undefined"
        ? localStorage.getItem(TOKEN_STORAGE_KEY)
        : null;

    if (!token) {
      return null;
    }

    try {
      const response = await apiRequest("/auth/me");
      const user = response?.data ?? response?.user ?? response;
      if (user) {
        persistSession(user, null);
      }
      return user;
    } catch (error) {
      if (!isNetworkError(error)) {
        throw error;
      }

      try {
        const stored = localStorage.getItem(USER_STORAGE_KEY);
        return stored ? JSON.parse(stored) : null;
      } catch {
        return null;
      }
    }
  },

  logout() {
    if (typeof localStorage === "undefined") {
      return;
    }

    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage errors cleanly
    }
  },
};
