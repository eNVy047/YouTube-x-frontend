"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import CommunityCard from "../../components/CommunityCard";
import { apiClient } from "../../lib/api-client";
import { useAuth } from "../../context/AuthContext";
import { getUrlFromValue } from "../../lib/youtube-api";

export default function CommunityPage() {
  const [tweets, setTweets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const data = await apiClient.get<any[]>("tweets/feed");
      setTweets(data || []);
    } catch (err) {
      console.error("Failed to fetch community feed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const handleLike = async (id: string) => {
    try {
      await apiClient.post(`likes/toggle/t/${id}`);
      fetchFeed();
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-12">
      <div className="mx-auto max-w-[1200px]">
        {/* Header Section */}
        <header className="mb-12 flex flex-col gap-2">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-2xl bg-[var(--orange-accent)] flex items-center justify-center text-white shadow-2xl shadow-[var(--orange-accent)]/20">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
            <h1 className="text-5xl font-black tracking-tight text-[var(--foreground)]">Community</h1>
          </div>
          <p className="text-lg text-[var(--text-secondary)] font-medium mt-2">Connect with world-class creators and the global tribe.</p>
        </header>

        <main className="max-w-3xl">
          {/* Create Post Section */}
          {user && (
            <div className="bg-white/50 backdrop-blur-xl border border-[var(--border-light)] rounded-[40px] p-8 mb-12 flex items-center gap-6 shadow-sm hover:shadow-2xl hover:bg-white transition-all duration-500 group">
              <div className="size-14 rounded-2xl overflow-hidden bg-white border border-[var(--border-light)] shadow-sm shrink-0">
                 {user.avatar && <img src={getUrlFromValue(user.avatar) || ""} className="size-full object-cover" alt="Avatar" />}
              </div>
              <button className="flex-1 text-left px-8 py-4 rounded-3xl bg-[var(--background)] text-[var(--text-secondary)] font-bold text-lg group-hover:bg-white border border-transparent group-hover:border-[var(--border-light)] transition-all">
                What's on your mind, {user.fullName?.split(" ")[0]}?
              </button>
              <button className="size-14 rounded-2xl bg-[var(--foreground)] text-white flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
            </div>
          )}

          {/* Feed */}
          <div className="space-y-8">
            {loading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="bg-white border border-[var(--border-light)] rounded-[40px] p-8 h-56 animate-pulse flex flex-col gap-6">
                  <div className="flex items-center gap-6">
                    <div className="size-12 rounded-2xl bg-[var(--border-light)]/40" />
                    <div className="h-4 w-40 bg-[var(--border-light)]/40 rounded-lg" />
                  </div>
                  <div className="h-4 w-full bg-[var(--border-light)]/40 rounded-lg" />
                  <div className="h-4 w-2/3 bg-[var(--border-light)]/40 rounded-lg" />
                </div>
              ))
            ) : tweets.length > 0 ? (
              tweets.map(tweet => (
                <CommunityCard 
                  key={tweet._id} 
                  tweet={tweet} 
                  onLike={handleLike}
                />
              ))
            ) : (
              <div className="py-32 text-center bg-white rounded-[40px] border border-dashed border-[var(--border-light)]">
                <div className="size-24 rounded-[32px] bg-[var(--background)] flex items-center justify-center mx-auto mb-8 border border-[var(--border-light)]">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-secondary)]"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                </div>
                <h3 className="text-3xl font-black text-[var(--foreground)]">Quiet moments.</h3>
                <p className="text-lg text-[var(--text-secondary)] font-medium mt-2">The tribe is getting ready. Be the first to start the conversation.</p>
              </div>
            )}
          </div>

          <div className="h-20" />
        </main>
      </div>
    </div>
  );
}
