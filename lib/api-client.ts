const API_BASE_URL = "/api/v1";

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | undefined>;
}

class ApiClient {
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  private subscribeTokenRefresh(cb: (token: string) => void) {
    this.refreshSubscribers.push(cb);
  }

  private onTokenRefreshed(token: string) {
    this.refreshSubscribers.forEach((cb) => cb(token));
    this.refreshSubscribers = [];
  }

  private onTokenRefreshFailed() {
    this.refreshSubscribers.forEach((cb) => cb('')); // empty string signifies failure
    this.refreshSubscribers = [];
  }

  private buildUrl(path: string, params?: Record<string, string | number | undefined>) {
    const base = API_BASE_URL.endsWith("/") ? API_BASE_URL : `${API_BASE_URL}/`;
    const url = new URL(path.startsWith("/") ? path.slice(1) : path, "http://localhost" + base);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && `${value}` !== "") {
          url.searchParams.set(key, String(value));
        }
      });
    }
    return url.pathname + url.search;
  }

  private getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("accessToken");
  }

  private setAccessToken(token: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem("accessToken", token);
  }

  private clearAuth(shouldRedirect = true) {
    if (typeof window === "undefined") return;
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    this.onTokenRefreshFailed();
    
    if (shouldRedirect && !window.location.pathname.startsWith("/auth")) {
      window.location.href = "/auth?mode=login";
    }
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { params, ...fetchOptions } = options;
    const url = this.buildUrl(path, params);
    
    // Set headers
    const token = this.getAccessToken();
    const headers = new Headers(fetchOptions.headers || {});
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    
    const finalOptions: RequestInit = {
      ...fetchOptions,
      headers,
      credentials: "include",
    };

    try {
      let response = await fetch(url, finalOptions);

      // Handle 401 Unauthorized
      if (response.status === 401 && !path.includes("users/login") && !path.includes("users/refresh-token")) {
        // Identify if this is a background check that shouldn't force a redirect
        const isBackgroundCheck = path.includes("users/current-user");

        if (!this.isRefreshing) {
          this.isRefreshing = true;
          
          try {
            const refreshResponse = await fetch(this.buildUrl("users/refresh-token"), {
              method: "POST",
              credentials: "include",
            });

            if (refreshResponse.ok) {
              const refreshData = await refreshResponse.json();
              const newToken = refreshData.data.accessToken;
              this.setAccessToken(newToken);
              this.isRefreshing = false;
              this.onTokenRefreshed(newToken);
            } else {
              this.isRefreshing = false;
              const redirected = !isBackgroundCheck;
              this.clearAuth(redirected);
              if (redirected) {
                // If redirecting, we don't necessarily need to throw a noisy error that bubbles to UI
                return Promise.reject(new Error("Session expired"));
              }
              throw new Error("Session expired");
            }
          } catch (err) {
            this.isRefreshing = false;
            this.clearAuth(!isBackgroundCheck);
            throw err;
          }
        }

        // Wait for the token refresh to complete
        return new Promise<T>((resolve, reject) => {
          this.subscribeTokenRefresh(async (newToken) => {
            if (!newToken) {
                return reject(new Error("Session expired"));
            }
            try {
              headers.set("Authorization", `Bearer ${newToken}`);
              const retryResponse = await fetch(url, {
                ...finalOptions,
                headers,
              });
              const data = await retryResponse.json();
              if (!retryResponse.ok) throw new Error(data.message || "Retry failed");
              resolve(data.data);
            } catch (err) {
              reject(err);
            }
          });
        });
      }

      const rawText = await response.text();
      let parsed: any = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : null;
      } catch {
        parsed = null;
      }

      if (!response.ok) {
        const serverMessage =
          parsed?.message ??
          parsed?.error ??
          (typeof rawText === "string" && rawText.trim() ? rawText.trim() : null);

        // Surface the actual backend response for debugging (status + body).
        console.error(`API Error Response [${path}]:`, {
          status: response.status,
          statusText: response.statusText,
          url,
          body: parsed ?? rawText,
        });

        throw new Error(serverMessage || `Request failed (${response.status})`);
      }

      return (parsed?.data ?? parsed) as T;
    } catch (error: any) {
      if (error?.message !== "Session expired") {
        console.error(`API Error [${path}]:`, error);
      }
      throw error;
    }
  }

  get<T>(path: string, params?: Record<string, string | number | undefined>, options: RequestInit = {}) {
    return this.request<T>(path, { ...options, method: "GET", params });
  }

  post<T>(path: string, body?: any, options: RequestInit = {}) {
    return this.request<T>(path, {
      ...options,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  patch<T>(path: string, body?: any, options: RequestInit = {}) {
    return this.request<T>(path, {
      ...options,
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(path: string, options: RequestInit = {}) {
    return this.request<T>(path, { ...options, method: "DELETE" });
  }
}

export const apiClient = new ApiClient();
