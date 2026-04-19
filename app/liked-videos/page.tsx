"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import {
  fetchLikedVideos,
  normalizeVideo,
  type NormalizedVideo
} from "../../lib/youtube-api";

const formatViews = (value: number) =>
  new Intl.NumberFormat("en", {
    notation: value >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);

const formatTimeAgo = (dateValue: string) => {
  const timestamp = new Date(dateValue).getTime();
  const delta = Math.max(1, Date.now() - timestamp);
  const seconds = Math.floor(delta / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return "just now";
};

const formatDuration = (duration: number) => {
  if (!duration || duration < 1) return "0:00";
  const totalSeconds = Math.floor(duration);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

function VideoCard({ video }: { video: NormalizedVideo }) {
  return (
    <article className="group overflow-hidden rounded-[28px] border border-black/5 bg-white/80 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_90px_rgba(15,23,42,0.14)]">
      <Link href={`/watch/${video.id}`} className="block">
        <div className="relative aspect-video overflow-hidden bg-slate-100">
          {video.thumbnailUrl ? (
            <Image
              src={video.thumbnailUrl}
              alt={video.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="absolute inset-0 bg-linear-to-br from-[#ff6a3d] via-[#ef4444] to-[#0f172a]" />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/10 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
            <span className="rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md">
              {formatDuration(video.duration)}
            </span>
          </div>
        </div>
      </Link>

      <div className="space-y-4 p-5">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-900 text-xs font-semibold text-white ring-1 ring-black/5">
            {video.channelAvatar ? (
              <Image
                src={video.channelAvatar}
                alt={video.channelName}
                width={40}
                height={40}
                className="size-10 object-cover"
              />
            ) : (
              <span>{video.channelName.charAt(0)}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-sm font-semibold leading-tight text-slate-950 group-hover:text-blue-600 transition">
              {video.title}
            </h3>
            <p className="mt-1 text-xs text-slate-500">{video.channelName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <span>{formatViews(video.views)} views</span>
          <span className="size-1 rounded-full bg-slate-300" />
          <span>{formatTimeAgo(video.createdAt)}</span>
        </div>
      </div>
    </article>
  );
}

export default function LikedVideosPage() {
  const { user, loading: authLoading } = useAuth();
  const [videos, setVideos] = useState<NormalizedVideo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user) {
      const loadLikedVideos = async () => {
        try {
          const data = await fetchLikedVideos();
          // Each object in 'likes' usually has a .video property
          const normalized = (data || []).map((item: any) => normalizeVideo(item.likedVideo || item.video)).filter((v: { id: string; }) => v && v.id && !v.id.startsWith("unknown-"));
          setVideos(normalized);
        } catch (err) {
          console.error("Failed to load liked videos", err);
        } finally {
          setLoading(false);
        }
      };
      loadLikedVideos();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [user, authLoading]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8 md:px-6">
        <Sidebar />

        <main className="flex-1 min-w-0">
          <header className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Collection</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">Liked Videos</h1>
            <p className="mt-3 text-lg text-slate-600">All the content you've shown appreciation for, in one place.</p>
          </header>

          {!user && !loading ? (
            <div className="flex flex-col items-center justify-center rounded-[32px] border border-dashed border-slate-200 bg-white/50 p-16 text-center backdrop-blur-xl">
              <div className="size-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-6">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Sign in to see your likes</h2>
              <p className="mt-2 text-slate-500 max-w-sm mx-auto">Your liked videos will appear here once you're logged in to your account.</p>
              <Link href="/auth" className="mt-8 rounded-2xl bg-slate-950 px-8 py-3 font-bold text-white shadow-xl hover:bg-slate-800 transition">
                Sign In
              </Link>
            </div>
          ) : loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-4">
                  <div className="aspect-video rounded-[28px] bg-slate-200" />
                  <div className="space-y-2 px-2">
                    <div className="h-4 w-5/6 bg-slate-200 rounded-full" />
                    <div className="h-3 w-1/2 bg-slate-200 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : videos.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {videos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[32px] border border-dashed border-slate-200 bg-white/50 p-20 text-center backdrop-blur-xl">
              <h3 className="text-xl font-bold text-slate-900">No liked videos yet</h3>
              <p className="mt-2 text-slate-500">Videos you like will appear here for easy access later.</p>
              <Link href="/" className="mt-8 font-bold text-slate-950 underline underline-offset-4 decoration-slate-300 hover:decoration-slate-950 transition">
                Browse Videos
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
