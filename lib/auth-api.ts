const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000/api/v1";

import { apiClient } from "./api-client";

export const authApi = {
  async register(formData: FormData) {
    return apiClient.request<any>("users/register", {
      method: "POST",
      body: formData,
    });
  },

  async login(data: any) {
    return apiClient.request<any>("users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },

  async socialAuth(data: any) {
    return apiClient.post<any>("users/social-auth", data);
  },

  async forgotPassword(email: string) {
    return apiClient.post<any>("users/forgot-password", { email });
  },

  async updateAccountDetails(data: any) {
    return apiClient.patch<any>("users/update-account", data);
  },

  async updateAvatar(formData: FormData) {
    return apiClient.request<any>("users/avatar", {
      method: "PATCH",
      body: formData,
    });
  },

  async updateCoverImage(formData: FormData) {
    return apiClient.request<any>("users/cover-image", {
      method: "PATCH",
      body: formData,
    });
  },

  async resetPassword(data: any) {
    return apiClient.post<any>("users/reset-password", data);
  },

  async changePassword(data: any) {
    return apiClient.post<any>("users/change-password", data);
  },

  async logout() {
    return apiClient.post<any>("users/logout");
  },

  async handleResponse(response: Response) {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "An error occurred");
    }
    return data.data;
  },
};
