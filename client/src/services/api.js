export const API_BASE =
  import.meta.env?.VITE_API_URL || "http://localhost:5000/api";

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const config = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  };

  const token =
    typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);

  if (response.status === 401) {
    const isAuthCredentialEndpoint =
      endpoint.startsWith("/auth/login") ||
      endpoint.startsWith("/auth/register");

    if (!isAuthCredentialEndpoint) {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("studyai_user_v1");
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("studyai:unauthorized"));
        if (window.location.pathname !== "/login") {
          window.location.assign("/login");
        }
      }
    }

    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Session expired. Please sign in again.");
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const apiClient = apiRequest;
