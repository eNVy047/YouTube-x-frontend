"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { fetchAllTweets, toggleTweetLike } from "../../lib/youtube-api";
import Sidebar from "@/components/Sidebar";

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

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";

const FeedPage = () => {
  const [tweets, setTweets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTweets = async () => {
      try {
        const res = await fetchAllTweets();
        // Since api client unwraps data automatically
        setTweets(res || []);
      } catch (err) {
        console.error("Failed to load global feed", err);
      } finally {
        setLoading(false);
      }
    };
    loadTweets();
  }, []);

  const handleToggleTweetLike = async (tweetId: string) => {
    // Optimistic Update
    setTweets((prev) =>
      prev.map((t) => {
        if (t._id === tweetId) {
          return {
            ...t,
            isLiked: !t.isLiked,
            likesCount: t.isLiked ? t.likesCount - 1 : t.likesCount + 1,
          };
        }
        return t;
      })
    );
    try {
      await toggleTweetLike(tweetId);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8 md:px-6">
        <Sidebar />
        <div className="flex-1 min-w-0">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Community Feed</h1>
            <p className="mt-2 text-slate-500">Discover updates, announcements, and thoughts from creators across the platform.</p>
          </div>
          <Link
            href="/"
            className="hidden sm:flex items-center gap-2 rounded-2xl bg-black/5 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-black/10 text-slate-900"
          >
            ← Back to videos
          </Link>
        </header>

        <main className="space-y-4">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-[28px] border border-black/5 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-full bg-slate-200"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-1/4 rounded bg-slate-200"></div>
                    <div className="h-3 w-1/6 rounded bg-slate-200"></div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-4 w-full rounded bg-slate-200"></div>
                  <div className="h-4 w-5/6 rounded bg-slate-200"></div>
                </div>
              </div>
            ))
          ) : tweets.length > 0 ? (
            tweets.map((tweet) => (
              <article key={tweet._id} className="rounded-[28px] border border-black/5 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
                <div className="flex items-start gap-4 mb-4">
                  <Link href={`/c/${tweet.ownerDetails?.username}`} className="size-12 rounded-full bg-slate-100 overflow-hidden shrink-0 hover:ring-2 hover:ring-slate-900/10 transition">
                    {tweet.ownerDetails?.avatar?.url ? (
                      <img src={tweet.ownerDetails.avatar.url} className="size-full object-cover" alt={tweet.ownerDetails.fullName} />
                    ) : (
                      <div className="size-full flex items-center justify-center text-slate-400 font-bold text-base">
                        {getInitials(tweet.ownerDetails?.fullName || "User")}
                      </div>
                    )}
                  </Link>
                  <div>
                    <Link href={`/c/${tweet.ownerDetails?.username}`} className="font-bold text-base text-slate-900 hover:underline">
                      {tweet.ownerDetails?.fullName || "User"}
                    </Link>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">@{tweet.ownerDetails?.username} • {formatTimeAgo(tweet.createdAt)}</p>
                  </div>
                </div>

                <p className="text-[15px] text-slate-800 whitespace-pre-wrap leading-relaxed px-1 font-medium">{tweet.content}</p>

                <div className="mt-5 flex items-center gap-6 border-t border-black/5 pt-4">
                  <button
                    onClick={() => handleToggleTweetLike(tweet._id)}
                    className={`flex items-center gap-2 text-sm font-semibold transition ${tweet.isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}
                  >
                    <div className={`p-2 rounded-full transition ${tweet.isLiked ? 'bg-rose-50' : 'hover:bg-rose-50'}`}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={tweet.isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
                    </div>
                    {tweet.likesCount || 0}
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="py-20 text-center">
              <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-6">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900">It's quiet in here</h3>
              <p className="text-slate-500 mt-2 max-w-SM mx-auto">No one has posted any community updates yet. Check back soon!</p>
            </div>
          )}
        </main>
      </div>
    </div>
  </div>
);
};

export default FeedPage;
