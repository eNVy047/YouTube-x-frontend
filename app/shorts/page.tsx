"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { fetchAllTweets, toggleTweetLike, getUrlFromValue } from "../../lib/youtube-api";
import { useAuth } from "../../context/AuthContext";
import Link from "next/link";

type Tweet = {
  _id: string;
  content: string;
  ownerDetails: {
    _id: string;
    username: string;
    fullName: string;
    avatar: string;
  };
  likesCount: number;
  isLiked?: boolean;
  createdAt: string;
};

const formatTimeAgo = (dateValue: string) => {
  const timestamp = new Date(dateValue).getTime();
  const delta = Math.max(1, Date.now() - timestamp);
  const minutes = Math.floor(delta / (1000 * 60));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
};

export default function ShortsPage() {
  const { user } = useAuth();
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTweets();
  }, []);

  const loadTweets = async () => {
    setLoading(true);
    try {
      const data = await fetchAllTweets();
      setTweets(data);
    } catch (err) {
      console.error("Failed to load tweets:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (tweetId: string) => {
    if (!user) return;
    try {
      await toggleTweetLike(tweetId);
      setTweets(prev => prev.map(t => 
        t._id === tweetId 
          ? { ...t, likesCount: t.isLiked ? t.likesCount - 1 : t.likesCount + 1, isLiked: !t.isLiked }
          : t
      ));
    } catch (err) {
      console.error("Like Error:", err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto py-20 space-y-10 px-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse bg-white rounded-[40px] p-10 border border-[var(--border-light)]/40 space-y-6">
            <div className="flex gap-6">
              <div className="size-14 rounded-2xl bg-[var(--border-light)]/40" />
              <div className="flex-1 space-y-3">
                <div className="h-4 w-40 bg-[var(--border-light)]/40 rounded-lg" />
                <div className="h-3 w-28 bg-[var(--border-light)]/40 rounded-lg" />
              </div>
            </div>
            <div className="h-24 w-full bg-[var(--border-light)]/40 rounded-3xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-12">
      <div className="max-w-2xl mx-auto">
        <header className="mb-12 flex flex-col gap-2">
           <h1 className="text-5xl font-black tracking-tight text-[var(--foreground)]">Discover</h1>
           <p className="text-lg text-[var(--text-secondary)] font-medium">Real-time thoughts from the Orange community.</p>
        </header>
        
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          {tweets.map((tweet) => (
            <article key={tweet._id} className="bg-white rounded-[40px] p-10 border border-[var(--border-light)] shadow-sm hover:shadow-2xl hover:scale-[1.01] transition-all duration-500 group">
              <div className="flex gap-6">
                <Link href={`/c/${tweet.ownerDetails.username}`} className="shrink-0">
                  <div className="size-14 rounded-2xl overflow-hidden bg-white border border-[var(--border-light)] shadow-sm flex items-center justify-center font-black text-lg text-[var(--text-secondary)] group-hover:ring-2 group-hover:ring-[var(--orange-accent)] transition-all">
                    {getUrlFromValue(tweet.ownerDetails.avatar) ? (
                      <img 
                        src={getUrlFromValue(tweet.ownerDetails.avatar)!} 
                        alt={tweet.ownerDetails.fullName} 
                        className="size-full object-cover"
                      />
                    ) : (
                      <span>{tweet.ownerDetails.fullName?.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                </Link>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Link href={`/c/${tweet.ownerDetails.username}`} className="text-[17px] font-black text-[var(--foreground)] hover:text-[var(--orange-accent)] transition truncate">
                      {tweet.ownerDetails.fullName}
                    </Link>
                    <span className="text-[11px] font-black uppercase tracking-widest text-[var(--text-secondary)] opacity-40 ml-2">{formatTimeAgo(tweet.createdAt)}</span>
                  </div>
                  
                  <p className="text-[18px] text-[var(--foreground)] leading-snug font-semibold whitespace-pre-wrap mb-8">
                    {tweet.content}
                  </p>

                  <div className="flex items-center gap-10">
                    <button 
                      onClick={() => handleLike(tweet._id)}
                      className={`flex items-center gap-3 text-sm font-black transition-all hover:scale-110 ${
                        tweet.isLiked ? "text-[var(--orange-accent)]" : "text-[var(--text-secondary)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill={tweet.isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7z" />
                      </svg>
                      {tweet.likesCount}
                    </button>
                    
                    <button className="flex items-center gap-3 text-sm font-black text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:scale-110 transition-all">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                      {Math.floor(Math.random() * 10)}
                    </button>

                    <button className="ml-auto flex items-center gap-3 text-sm font-black text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:scale-110 transition-all">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                         <path d="M4 12V4a2 2 0 0 1 2-2h10l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4" /><path d="M12 18l4-4-4-4" /><path d="M16 14H8" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
          
          {tweets.length === 0 && (
            <div className="text-center py-32 bg-white rounded-[40px] border border-dashed border-[var(--border-light)]">
               <h3 className="text-3xl font-black text-[var(--foreground)] mb-3">Quiet feed.</h3>
               <p className="text-lg text-[var(--text-secondary)] font-medium max-w-sm mx-auto">Follow creators in the Orange community to see their discoveries here.</p>
               <Link href="/" className="inline-block mt-10 px-8 py-3 bg-[var(--foreground)] text-white font-bold rounded-full hover:scale-105 transition-all shadow-xl">Back to Home</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
