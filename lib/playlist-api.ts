import { apiClient } from "./api-client";

export const playlistApi = {
  async createPlaylist(data: { name: string; description: string; isPrivate?: boolean }) {
    return apiClient.post<any>("playlists", data);
  },

  async getUserPlaylists(userId: string) {
    return apiClient.get<any>(`playlists/user/${userId}`);
  },

  async getPlaylistById(playlistId: string) {
    return apiClient.get<any>(`playlists/${playlistId}`);
  },

  async addVideoToPlaylist(videoId: string, playlistId: string) {
    return apiClient.patch<any>(`playlists/add/${videoId}/${playlistId}`);
  },

  async removeVideoFromPlaylist(videoId: string, playlistId: string) {
    return apiClient.patch<any>(`playlists/remove/${videoId}/${playlistId}`);
  },

  async updatePlaylist(playlistId: string, data: { name?: string; description?: string; isPrivate?: boolean }) {
    return apiClient.patch<any>(`playlists/${playlistId}`, data);
  },

  async deletePlaylist(playlistId: string) {
    return apiClient.delete<any>(`playlists/${playlistId}`);
  }
};
