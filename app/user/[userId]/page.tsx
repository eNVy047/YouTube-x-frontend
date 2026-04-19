"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Sidebar from "../../../components/Sidebar";
import { 
  fetchVideoFeed, 
  normalizeVideo, 
  type NormalizedVideo,
  type ApiUser
} from "../../../lib/youtube-api";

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
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="absolute inset-0 bg-linear-to-br from-slate-200 to-slate-300" />
          )}
        </div>
      </Link>
      <div className="p-4">
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-950">{video.title}</h3>
        <div className="mt-2 flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          <span>{formatViews(video.views)} views</span>
          <span className="size-1 rounded-full bg-slate-200" />
          <span>{formatTimeAgo(video.createdAt)}</span>
        </div>
      </div>
    </article>
  );
}

export default function UserVideosPage() {
  const { userId } = useParams<{ userId: string }>();
  const [videos, setVideos] = useState<NormalizedVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [owner, setOwner] = useState<ApiUser | null>(null);

  useEffect(() => {
    const loadUserVideos = async () => {
      try {
        setLoading(true);
        const res = await fetchVideoFeed({ userId, limit: 20 });
        const docs = res.docs || [];
        setVideos(docs.map(normalizeVideo));
        
        if (docs.length > 0) {
           const firstVideo = docs[0];
           setOwner(firstVideo.ownerDetails || firstVideo.owner || null);
        }
      } catch (err) {
        console.error("Failed to load user videos", err);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadUserVideos();
    }
  }, [userId]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8 md:px-6">
        <Sidebar />

        <main className="flex-1 min-w-0">
          {loading ? (
            <div className="animate-pulse">
               <div className="h-20 w-1/3 bg-slate-100 rounded-3xl mb-8" />
               <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="aspect-video bg-slate-100 rounded-[28px]" />
                  ))}
               </div>
            </div>
          ) : (
            <>
               <header className="mb-10 flex items-center gap-6">
                  <div className="size-20 rounded-full bg-slate-900 flex items-center justify-center text-white overflow-hidden shadow-xl">
                     {owner?.avatar ? (
                        <img src={owner.avatar} className="size-full object-cover" alt={owner.fullName} />
                     ) : (
                        <span className="text-2xl font-black">{owner?.fullName?.[0] || owner?.username?.[0] || "U"}</span>
                     )}
                  </div>
                  <div>
                    <h1 className="text-3xl font-black text-slate-900">{owner?.fullName || owner?.username || "Creator"}</h1>
                    <p className="text-slate-500 font-medium">@{owner?.username} • Videos</p>
                  </div>
               </header>

               {videos.length > 0 ? (
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                     {videos.map(video => <VideoCard key={video.id} video={video} />)}
                  </div>
               ) : (
                  <div className="py-20 text-center rounded-[40px] border border-dashed border-slate-200">
                     <p className="text-slate-400 font-medium italic">No videos found for this user.</p>
                  </div>
               )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
