"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "../../context/AuthContext";
import { 
  fetchWatchHistory, 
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
  const hours = Math.floor(delta / (1000 * 60 * 60));
  if (hours > 24) return `${Math.floor(hours / 24)}d ago`;
  if (hours > 0) return `${hours}h ago`;
  return "now";
};

const formatDuration = (duration: number) => {
  if (!duration || duration < 1) return "0:00";
  const totalSeconds = Math.floor(duration);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

function VideoCard({ video }: { video: NormalizedVideo }) {
  return (
    <article className="group cursor-pointer">
      <Link href={`/watch/${video.id}`} className="block relative">
        <div className="relative aspect-video overflow-hidden rounded-[32px] bg-white border border-[var(--border-light)] shadow-sm group-hover:shadow-2xl group-hover:scale-[1.02] transition-all duration-500">
          {video.thumbnailUrl && (
            <Image
              src={video.thumbnailUrl}
              alt={video.title}
              fill
              className="object-cover"
            />
          )}
          <div className="absolute bottom-4 right-4 px-2 py-1 bg-black/60 backdrop-blur-md rounded-xl text-[11px] font-bold text-white shadow-xl">
            {formatDuration(video.duration)}
          </div>
        </div>
      </Link>

      <div className="mt-6 flex gap-4 px-2">
        <div className="size-10 rounded-2xl overflow-hidden bg-white border border-[var(--border-light)] flex items-center justify-center font-bold text-xs text-[var(--text-secondary)] shadow-sm shrink-0">
          {video.channelAvatar ? (
            <img src={video.channelAvatar} alt={video.channelName} className="size-full object-cover" />
          ) : (
            <span>{video.channelName.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <Link href={`/watch/${video.id}`}>
            <h3 className="text-[16px] font-black text-[var(--foreground)] leading-tight line-clamp-2 mb-1.5 group-hover:text-[var(--orange-accent)] transition-colors">
              {video.title}
            </h3>
          </Link>
          <div className="flex flex-col gap-0.5">
            <p className="text-[13px] font-bold text-[var(--text-secondary)]">{video.channelName}</p>
            <p className="text-[12px] font-semibold text-[var(--text-secondary)]/50 uppercase tracking-tighter">
              {formatViews(video.views)} views • {formatTimeAgo(video.createdAt)}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const [videos, setVideos] = useState<NormalizedVideo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user) {
      const loadHistory = async () => {
        try {
          const data = await fetchWatchHistory();
          const normalized = (data || []).map((item: any) => normalizeVideo(item)).filter(v => v && v.id && !v.id.startsWith("unknown-"));
          setVideos(normalized);
        } catch (err) {
          console.error("Failed to load history", err);
        } finally {
          setLoading(false);
        }
      };
      loadHistory();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [user, authLoading]);

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-12">
      <div className="mx-auto max-w-[1400px]">
        <header className="mb-12">
          <h1 className="text-5xl font-black tracking-tight text-[var(--foreground)]">History</h1>
          <p className="text-lg text-[var(--text-secondary)] font-medium mt-2">Revisit your most meaningful discoveries.</p>
        </header>

        {!user && !loading ? (
           <div className="flex flex-col items-center justify-center rounded-[40px] border border-[var(--border-light)] bg-white p-24 text-center shadow-sm">
              <div className="size-20 bg-[var(--background)] rounded-[28px] flex items-center justify-center text-[var(--text-secondary)] mb-8 border border-[var(--border-light)] shadow-inner">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <h2 className="text-3xl font-bold text-[var(--foreground)] mb-3">Your past, synced.</h2>
              <p className="text-lg text-[var(--text-secondary)] font-medium max-w-sm mx-auto mb-10">Sign in to sync your journey across all your devices and find your way back.</p>
              <Link href="/auth" className="px-10 py-4 bg-[var(--foreground)] text-white rounded-full font-black hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/10">
                Sign in to Orange
              </Link>
           </div>
        ) : loading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse space-y-6">
                <div className="aspect-video rounded-[32px] bg-[var(--border-light)]/40" />
                <div className="space-y-3 px-2">
                  <div className="h-5 w-5/6 bg-[var(--border-light)]/40 rounded-lg" />
                  <div className="h-4 w-1/2 bg-[var(--border-light)]/40 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : videos.length > 0 ? (
          <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[40px] border border-[var(--border-light)] bg-white p-24 text-center shadow-sm">
             <div className="size-20 bg-[var(--background)] rounded-[28px] flex items-center justify-center text-[var(--text-secondary)] mb-8 border border-[var(--border-light)]">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 6v6l4 2"/></svg>
             </div>
             <h3 className="text-3xl font-bold text-[var(--foreground)] mb-3">Empty echoes.</h3>
             <p className="text-lg text-[var(--text-secondary)] font-medium max-w-md mx-auto mb-10">Every moment you experience on Orange will be remembered here for you.</p>
             <Link href="/" className="text-lg font-black text-[var(--foreground)] underline underline-offset-8 decoration-[var(--orange-accent)] decoration-4 hover:decoration-[var(--foreground)] transition-all">
                Start watching now
             </Link>
          </div>
        )}
      </div>
    </div>
  );
}
