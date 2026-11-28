import { apiService } from "./api";

const TOKEN_KEY = "auth_token";

export const authService = {
  async login(email: string, password: string) {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/auth/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Login failed");
    }

    const result = await response.json();
    if (result.data?.token) {
      const user = await apiService.getUser(result.data.id, result.data.token);
      localStorage.setItem(TOKEN_KEY, result.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          id: result.data.id,
          email: email,
          role: user.role,
        }),
      );
    }
    return result.data;
  },

  async changePassword(email: string, password: string) {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/auth/change-password`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Password change failed");
    }
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem("user_id");
    localStorage.removeItem("user");
  },

  getToken() {
    if (typeof window === "undefined") return;

    return localStorage.getItem(TOKEN_KEY);
  },

  /** Clean token for Authorization headers */
  getCleanToken(): string {
    const token = this.getToken();
    if (!token) {
      throw new Error("Authentication token is missing");
    }

    return token
      .replace(/^"|"$/g, "")
      .replace(/^Bearer\s+/i, "")
      .trim();
  },

  getAuthHeaders(includeJson = true): HeadersInit {
    const headers: Record<string, string> = {
      Accept: "application/json",
      Authorization: `Bearer ${this.getCleanToken()}`,
    };
    if (includeJson) {
      headers["Content-Type"] = "application/json";
    }
    return headers;
  },

  isAuthenticated() {
    return !!this.getToken();
  },
};
