const API_BASE_URL = "/api/v1"

type ApiEnvelope<T> = {
  data: T
  message?: string
  success?: boolean
}

export type ApiUser = {
  handle: string
  email: string
  _id: string
  username?: string
  fullName?: string
  avatar?: string
  coverImage?: string
  description?: string
  isPremium?: boolean
}

export type ApiVideo = {
  _id: string
  title?: string
  description?: string
  views?: number
  duration?: number
  createdAt?: string
  thumbnail?: string | { url?: string }
  videoFile?: string | { url?: string }
  ownerDetails?: ApiUser
  owner?: ApiUser
  likesCount?: number
  commentsCount?: number
}

export type NormalizedVideo = {
  id: string
  title: string
  description: string
  views: number
  duration: number
  createdAt: string
  thumbnailUrl: string | null
  videoUrl: string | null
  channelName: string
  channelHandle: string
  channelAvatar: string | null
  likesCount: number
  commentsCount: number
}

export type PaginatedVideoResponse = {
  data: any
  docs: ApiVideo[]
  totalDocs?: number
  limit?: number
  page?: number
  totalPages?: number
  hasNextPage?: boolean
  nextPage?: number | null
  prevPage?: number | null
}

const buildUrl = (path: string, params?: Record<string, string | number | undefined>) => {
  const base = API_BASE_URL.endsWith("/") ? API_BASE_URL : `${API_BASE_URL}/`;
  const url = new URL(path.startsWith("/") ? path.slice(1) : path, "http://localhost" + base);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && `${value}` !== "") {
        url.searchParams.set(key, String(value))
      }
    })
  }

  return url.pathname + url.search;
}

import { apiClient } from "./api-client";

const unwrapData = async <T,>(response: Response): Promise<T> => {
  const payload = (await response.json()) as ApiEnvelope<T>

  if (!response.ok) {
    throw new Error(payload?.message || "Failed to load data")
  }

  return payload.data
}

export const getUrlFromValue = (value?: string | { url?: string } | null) => {
  if (!value) {
    return null
  }

  if (typeof value === "string") {
    return value
  }

  return value.url ?? null
}

export const normalizeVideo = (video: ApiVideo): NormalizedVideo => {
  if (!video) {
    return {
      id: `unknown-${Math.random().toString(36).substr(2, 9)}`,
      title: "Unknown Video",
      description: "",
      views: 0,
      duration: 0,
      createdAt: new Date().toISOString(),
      thumbnailUrl: null,
      videoUrl: null,
      channelName: "Unknown",
      channelHandle: "unknown",
      channelAvatar: null,
      likesCount: 0,
      commentsCount: 0
    };
  }
  const owner = video.ownerDetails ?? video.owner

  return {
    id: video._id,
    title: video.title ?? "Untitled video",
    description: video.description ?? "",
    views: video.views ?? 0,
    duration: video.duration ?? 0,
    createdAt: video.createdAt ?? new Date().toISOString(),
    thumbnailUrl: getUrlFromValue(video.thumbnail),
    videoUrl: getUrlFromValue(video.videoFile),
    channelName: owner?.fullName ?? owner?.username ?? "Unknown creator",
    channelHandle: owner?.username ?? "creator",
    channelAvatar: getUrlFromValue(owner?.avatar ?? null),
    likesCount: video.likesCount ?? 0,
    commentsCount: video.commentsCount ?? 0,
  }
}

export const fetchVideoFeed = (params: {
  page?: number
  limit?: number
  query?: string
  category?: string
  userId?: string
}) => {
  return apiClient.get<PaginatedVideoResponse>("videos", {
    page: params.page ?? 1,
    limit: params.limit ?? 12,
    query: params.query,
    category: params.category,
    userId: params.userId,
  })
}

export const fetchRecommendedVideos = (params: {
  page?: number
  limit?: number
  query?: string
  category?: string
  seedVideoId?: string
}) => {
  return apiClient.get<PaginatedVideoResponse>("videos/recommended", {
    page: params.page ?? 1,
    limit: params.limit ?? 8,
    query: params.query,
    category: params.category,
    seedVideoId: params.seedVideoId,
  })
}

export const fetchChannelProfile = (username: string) => {
  return apiClient.request<any>(`users/c/${username}`, {
    method: "GET",
  });
}

export const fetchCurrentUser = async () => {
  try {
    return await apiClient.get<ApiUser>("users/current-user");
  } catch {
    return null;
  }
}

export const fetchWatchHistory = async () => {
  try {
    return await apiClient.get<ApiVideo[]>("users/history");
  } catch {
    return [];
  }
}

export const fetchVideoById = (videoId: string) => {
  return apiClient.get<any>(`videos/${videoId}`);
}

// Interaction APIs
export const toggleVideoLike = (videoId: string) => {
  return apiClient.post<any>(`likes/video/${videoId}`);
}

export const fetchLikedVideos = () => {
  return apiClient.get<any>(`likes/videos`);
}

export const toggleTweetLike = (tweetId: string) => {
  return apiClient.post<any>(`likes/toggle/t/${tweetId}`);
}

export const toggleSubscription = (channelId: string) => {
  return apiClient.post<any>(`subscriptions/c/${channelId}`);
}

export const fetchChannelSubscribers = (channelId: string) => {
  return apiClient.get<any>(`subscriptions/c/${channelId}`);
}

export const fetchSubscribedChannels = (subscriberId: string) => {
  return apiClient.get<any>(`subscriptions/u/${subscriberId}`);
}

export const fetchUserPlaylists = (userId: string) => {
  return apiClient.get<any>(`playlists/user/${userId}`);
}

// Tweet APIs
export const fetchAllTweets = () => {
  return apiClient.get<any>(`tweets/feed`);
}

export const fetchUserTweets = (userId: string) => {
  return apiClient.get<any>(`tweets/user/${userId}`);
}

export const createTweet = (content: string) => {
  return apiClient.post<any>(`tweets`, { content });
}

export const updateTweet = (tweetId: string, content: string) => {
  return apiClient.patch<any>(`tweets/${tweetId}`, { content });
}

export const deleteTweet = (tweetId: string) => {
  return apiClient.delete<any>(`tweets/${tweetId}`);
}

// Comments APIs
export const fetchComments = (videoId: string) => {
  return apiClient.get<any>(`comments/${videoId}`);
}

export const addComment = (videoId: string, content: string) => {
  return apiClient.post<any>(`comments/${videoId}`, { content });
}

export const deleteComment = (commentId: string) => {
  return apiClient.delete<any>(`comments/c/${commentId}`);
}

export const togglePremiumStatus = () => {
  return apiClient.post<{ isPremium: boolean }>(`users/toggle-premium`);
}
