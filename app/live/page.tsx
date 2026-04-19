"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { fetchVideoFeed, normalizeVideo, type NormalizedVideo } from "../../lib/youtube-api";

export default function OrangeLivePage() {
  const [liveVideos, setLiveVideos] = useState<NormalizedVideo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLiveFeed() {
      try {
        const res = await fetchVideoFeed({ isLive: "true" } as any);
        setLiveVideos(res.docs.map(normalizeVideo));
      } catch (err) {
        console.error("Failed to load live feed:", err);
      } finally {
        setLoading(false);
      }
    }
    loadLiveFeed();
  }, []);

  if (loading) {
    return (
      <div className="px-6 py-12 max-w-[1800px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-4 animate-pulse">
              <div className="aspect-video bg-[var(--border-light)]/40 rounded-[32px]" />
              <div className="flex gap-4">
                <div className="size-10 rounded-2xl bg-[var(--border-light)]/40 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-[var(--border-light)]/40 rounded-lg w-3/4" />
                  <div className="h-3 bg-[var(--border-light)]/40 rounded-lg w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-12 max-w-[1800px] mx-auto min-h-screen">
      <div className="flex flex-col gap-2 mb-12">
        <div className="flex items-center gap-3">
           <span className="size-3 rounded-full bg-red-600 shadow-[0_0_12px_rgba(220,38,38,0.5)] animate-pulse" />
           <span className="text-[11px] font-black uppercase tracking-widest text-red-600">On Air</span>
        </div>
        <h1 className="text-5xl font-black tracking-tight text-[var(--foreground)]">Orange Live</h1>
        <p className="text-lg text-[var(--text-secondary)] font-medium">Curated real-time experiences from around the world.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16 py-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        {liveVideos.map((video) => (
          <article key={video.id} className="group cursor-pointer">
            <Link href={`/watch/${video.id}`} className="block relative">
              <div className="relative aspect-video overflow-hidden rounded-[32px] bg-white border border-[var(--border-light)] shadow-sm group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] group-hover:scale-[1.02] transition-all duration-700">
                {video.thumbnailUrl && (
                  <Image
                    src={video.thumbnailUrl}
                    alt={video.title}
                    fill
                    className="object-cover"
                  />
                )}
                <div className="absolute top-4 left-4 px-3 py-1.5 bg-red-600 backdrop-blur-md rounded-xl text-[10px] font-black text-white uppercase tracking-widest shadow-lg flex items-center gap-2">
                   <div className="size-1.5 rounded-full bg-white animate-pulse" />
                   Live
                </div>
                <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-xl text-[12px] font-bold text-white shadow-xl">
                  {(Math.random() * 10 + 1).toFixed(1)}K watching
                </div>
              </div>
            </Link>

            <div className="mt-6 flex gap-4 px-2">
              <Link href={`/c/${video.channelHandle}`} className="shrink-0">
                <div className="size-12 rounded-[18px] overflow-hidden bg-white border border-[var(--border-light)] flex items-center justify-center font-bold text-xs text-[var(--text-secondary)] shadow-sm group-hover:ring-2 group-hover:ring-[var(--orange-accent)] transition-all">
                  {video.channelAvatar ? (
                    <img src={video.channelAvatar} alt={video.channelName} className="size-full object-cover" />
                  ) : (
                    <span>{video.channelName.charAt(0).toUpperCase()}</span>
                  )}
                </div>
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/watch/${video.id}`}>
                  <h3 className="text-[17px] font-bold text-[var(--foreground)] leading-tight line-clamp-2 mb-2 group-hover:text-[var(--orange-accent)] transition-colors">
                    {video.title}
                  </h3>
                </Link>
                <div className="flex flex-col gap-1">
                   <Link href={`/c/${video.channelHandle}`} className="flex items-center gap-1.5 text-[14px] font-semibold text-[var(--text-secondary)] hover:text-[var(--foreground)] transition">
                     {video.channelName}
                     <div className="size-3.5 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-blue-500"><path d="M20 6L9 17l-5-5"/></svg>
                     </div>
                   </Link>
                   <p className="text-[13px] font-medium text-[var(--orange-accent)] uppercase tracking-wider">Live now</p>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {liveVideos.length === 0 && (
        <div className="text-center py-40 bg-white rounded-[40px] border border-dashed border-[var(--border-light)] shadow-sm animate-in zoom-in duration-500">
          <div className="size-24 bg-[var(--background)] rounded-[32px] flex items-center justify-center mx-auto mb-8 border border-[var(--border-light)] shadow-inner">
             <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-secondary)]"><circle cx="12" cy="12" r="10"/><path d="m16 8-8 8M8 8l8 8"/></svg>
          </div>
          <h2 className="text-3xl font-bold text-[var(--foreground)] mb-3">No live streams found.</h2>
          <p className="text-lg text-[var(--text-secondary)] font-medium max-w-md mx-auto">Check back regularly for curated live content from the Orange community.</p>
          <Link href="/" className="inline-block mt-10 px-8 py-3 bg-[var(--foreground)] text-white font-bold rounded-full hover:scale-105 transition-all shadow-xl">Explore Orange</Link>
        </div>
      )}
    </div>
  );
}
