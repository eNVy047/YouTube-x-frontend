import { apiClient } from "./api-client";

export const studioApi = {
  async getStats() {
    return apiClient.get<any>("dashboard/stats");
  },

  async getVideos() {
    return apiClient.get<any>("dashboard/videos");
  },

  async updateVideo(videoId: string, data: { title: string; description: string; thumbnail?: File }) {
    // If there is a thumbnail, we use FormData
    if (data.thumbnail) {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description);
      formData.append("thumbnail", data.thumbnail);
      
      return apiClient.request<any>(`videos/${videoId}`, {
        method: "PATCH",
        body: formData,
        headers: {
            // Let the browser set the content type with the boundary
        }
      });
    }

    return apiClient.patch<any>(`videos/${videoId}`, data);
  },

  async deleteVideo(videoId: string) {
    return apiClient.delete<any>(`videos/${videoId}`);
  },

  async togglePublishStatus(videoId: string) {
    return apiClient.patch<any>(`videos/toggle/publish/${videoId}`);
  },

  async publishVideo(data: {
    title: string;
    description: string;
    category: string;
    videoFile: File;
    thumbnail: File;
    isLive?: boolean;
    isForKids?: boolean;
    visibility?: string;
  }) {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("category", data.category);
    formData.append("videoFile", data.videoFile);
    formData.append("thumbnail", data.thumbnail);
    
    if (data.isLive !== undefined) formData.append("isLive", String(data.isLive));
    if (data.isForKids !== undefined) formData.append("isForKids", String(data.isForKids));
    if (data.visibility) formData.append("visibility", data.visibility);

    return apiClient.request<any>("videos", {
      method: "POST",
      body: formData,
    });
  }
};
