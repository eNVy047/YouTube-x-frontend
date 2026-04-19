"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchVideoFeed,
  normalizeVideo,
  type NormalizedVideo,
  type PaginatedVideoResponse,
} from "../lib/youtube-api";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

const categories = [
  "All", "Music", "Gaming", "Tech", "Design", "News", "Education", "Sports", "Food", "Lifestyle"
] as const;

const formatViews = (value: number) =>
  new Intl.NumberFormat("en", {
    notation: value >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);

const formatTimeAgo = (dateValue: string) => {
  const timestamp = new Date(dateValue).getTime();
  const delta = Math.max(1, Date.now() - timestamp);
  const days = Math.floor(delta / (1000 * 60 * 60 * 24));
  if (days > 365) return `${Math.floor(days / 365)}y`;
  if (days > 30) return `${Math.floor(days / 30)}mo`;
  if (days > 0) return `${days}d`;
  return "now";
};

function VideoCardSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="aspect-video rounded-3xl bg-[var(--border-light)]/40" />
      <div className="flex gap-4">
        <div className="size-10 rounded-2xl bg-[var(--border-light)]/40 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-full bg-[var(--border-light)]/40 rounded-lg" />
          <div className="h-4 w-2/3 bg-[var(--border-light)]/40 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

function VideoCard({ video }: { video: NormalizedVideo }) {
  return (
    <article className="group cursor-pointer">
      <Link href={`/watch/${video.id}`} className="block relative">
        <div className="relative aspect-video overflow-hidden rounded-[24px] bg-white border border-[var(--border-light)] shadow-sm group-hover:shadow-xl group-hover:scale-[1.02] transition-all duration-500">
          {video.thumbnailUrl && (
            <Image
              src={video.thumbnailUrl}
              alt={video.title}
              fill
              className="object-cover"
            />
          )}
          <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[11px] font-bold text-white">
            {video.duration ? `${Math.floor(video.duration / 60)}:${String(video.duration % 60).padStart(2, "0")}` : "0:00"}
          </div>
        </div>
      </Link>

      <div className="mt-4 flex gap-4 px-1">
        <Link href={`/c/${video.channelHandle}`} className="shrink-0">
          <div className="size-10 rounded-2xl overflow-hidden bg-white border border-[var(--border-light)] flex items-center justify-center font-bold text-xs text-[var(--text-secondary)] shadow-sm hover:ring-2 hover:ring-[var(--orange-accent)] transition-all">
            {video.channelAvatar ? (
              <img src={video.channelAvatar} alt={video.channelName} className="size-full object-cover" />
            ) : (
              <span>{video.channelName.charAt(0).toUpperCase()}</span>
            )}
          </div>
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/watch/${video.id}`}>
            <h3 className="text-[15px] font-bold text-[var(--foreground)] leading-[1.3] line-clamp-2 mb-1.5 group-hover:text-[var(--orange-accent)] transition-colors">
              {video.title}
            </h3>
          </Link>
          <div className="flex flex-col gap-0.5">
            <Link href={`/c/${video.channelHandle}`} className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--foreground)] transition w-fit">
              {video.channelName}
            </Link>
            <p className="text-[12px] font-semibold text-[var(--text-secondary)]/70">
              {formatViews(video.views)} views • {formatTimeAgo(video.createdAt)}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

const HomePage = () => {
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [feed, setFeed] = useState<NormalizedVideo[]>([]);
  const [feedMeta, setFeedMeta] = useState<PaginatedVideoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadMoreAnchorRef = useRef<HTMLDivElement | null>(null);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchVideoFeed({
        page: 1,
        limit: 12,
        query,
        category: selectedCategory === "All" ? "" : selectedCategory.toLowerCase()
      });
      setFeed(res.docs.map(normalizeVideo));
      setFeedMeta(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, query]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !feedMeta?.hasNextPage) return;
    setLoadingMore(true);
    try {
      const nextResult = await fetchVideoFeed({
        page: (feedMeta.page ?? 1) + 1,
        limit: 12,
        query,
        category: selectedCategory === "All" ? "" : selectedCategory.toLowerCase()
      });
      setFeed(prev => [...prev, ...nextResult.docs.map(normalizeVideo)]);
      setFeedMeta(nextResult);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMore(false);
    }
  }, [selectedCategory, feedMeta, loading, loadingMore, query]);

  useEffect(() => {
    const anchor = loadMoreAnchorRef.current;
    if (!anchor || !feedMeta?.hasNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting) loadMore(); },
      { rootMargin: "400px" }
    );
    observer.observe(anchor);
    return () => observer.disconnect();
  }, [feedMeta?.hasNextPage, loadMore]);

  return (
    <div className="px-6 py-6 max-w-[1800px] mx-auto min-h-screen">
      {/* Category Filter - Fixed below Navbar */}
      <div className="fixed top-[var(--header-height)] right-0 left-0 lg:left-[var(--sidebar-width)] z-30 h-14 bg-[var(--background)]/80 backdrop-blur-xl flex items-center px-6 gap-3 overflow-x-auto no-scrollbar border-b border-[var(--border-light)]/50 transition-all">
        {categories.map((item) => (
          <button
            key={item}
            onClick={() => setSelectedCategory(item)}
            className={`px-4 py-1.5 rounded-2xl text-[13px] font-bold transition-all shrink-0 border ${selectedCategory === item
                ? "bg-[var(--foreground)] text-white border-[var(--foreground)] shadow-lg shadow-black/5"
                : "bg-white text-[var(--foreground)] border-[var(--border-light)] hover:bg-[var(--background)]"
              }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="h-16" /> {/* Spacer for Category Pills */}

      {/* Main Video Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12 py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <VideoCardSkeleton key={i} />)
          : feed.map((video) => <VideoCard key={video.id} video={video} />)}
      </div>

      <div ref={loadMoreAnchorRef} className="h-20" />

      {loadingMore && (
        <div className="flex justify-center pb-20">
          <div className="size-10 border-4 border-[var(--border-light)] border-t-[var(--orange-accent)] rounded-full animate-spin shadow-sm" />
        </div>
      )}
    </div>
  );
};

export default HomePage;