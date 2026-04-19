"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { fetchSubscribedChannels, getUrlFromValue } from "../../lib/youtube-api";
import Link from "next/link";

export default function SubscriptionsPage() {
  const { user, loading: authLoading } = useAuth();
  const [channels, setChannels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user?._id) {
      const loadSubscriptions = async () => {
        try {
          const data = await fetchSubscribedChannels(user._id);
          setChannels(data || []);
        } catch (err) {
          console.error("Failed to load subscriptions", err);
        } finally {
          setLoading(false);
        }
      };
      loadSubscriptions();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [user, authLoading]);

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-12">
      <div className="mx-auto max-w-[1200px]">
        <header className="mb-12 flex flex-col gap-2">
          <h1 className="text-5xl font-black tracking-tight text-[var(--foreground)]">Following</h1>
          <p className="text-lg text-[var(--text-secondary)] font-medium">Your curated list of creators and pioneers.</p>
        </header>

        {!user && !loading ? (
          <div className="flex flex-col items-center justify-center rounded-[40px] border border-[var(--border-light)] bg-white p-20 text-center shadow-sm">
            <div className="size-20 bg-[var(--background)] rounded-[28px] flex items-center justify-center text-[var(--text-secondary)] mb-8 border border-[var(--border-light)] shadow-inner">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
            </div>
            <h2 className="text-3xl font-bold text-[var(--foreground)] mb-3">Keep up with the best.</h2>
            <p className="text-lg text-[var(--text-secondary)] font-medium max-w-sm mx-auto mb-10">Sign in to manage your following list and never miss a new experience.</p>
            <Link href="/auth" className="px-10 py-4 bg-[var(--foreground)] text-white rounded-full font-black hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/10">
              Sign in to Orange
            </Link>
          </div>
        ) : loading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse flex flex-col items-center rounded-[32px] bg-white p-8 border border-[var(--border-light)]/40">
                <div className="size-24 rounded-[28px] bg-[var(--border-light)]/40 mb-6" />
                <div className="h-4 w-2/3 bg-[var(--border-light)]/40 rounded-lg mb-3" />
                <div className="h-3 w-1/3 bg-[var(--border-light)]/40 rounded-lg" />
              </div>
            ))}
          </div>
        ) : channels.length > 0 ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {channels.map((sub) => {
              const channel = sub.subscribedChannel;
              return (
                <Link
                  key={sub._id}
                  href={`/c/${channel.username}`}
                  className="group flex flex-col items-center rounded-[32px] bg-white p-8 border border-[var(--border-light)] shadow-sm hover:shadow-2xl hover:scale-[1.02] transition-all duration-500"
                >
                  <div className="relative size-28 shrink-0 overflow-hidden rounded-[28px] bg-[var(--background)] border border-[var(--border-light)] shadow-inner group-hover:ring-4 group-hover:ring-[var(--orange-accent)]/20 transition-all">
                    {channel.avatar ? (
                      <img
                        src={getUrlFromValue(channel.avatar) || ""}
                        alt={channel.fullName}
                        className="size-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition duration-700"
                      />
                    ) : (
                      <div className="size-full flex items-center justify-center text-[var(--text-secondary)] font-black text-2xl uppercase">
                        {channel.username[0]}
                      </div>
                    )}
                  </div>
                  <div className="mt-6 text-center">
                    <h3 className="text-lg font-black text-[var(--foreground)] line-clamp-1 group-hover:text-[var(--orange-accent)] transition-colors">{channel.fullName}</h3>
                    <p className="text-[13px] font-bold text-[var(--text-secondary)] mt-1 uppercase tracking-tighter opacity-60">@{channel.username}</p>
                    <div className="mt-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 bg-[var(--background)] border border-[var(--border-light)] text-[11px] font-black uppercase tracking-widest text-[var(--text-secondary)] group-hover:text-[var(--orange-accent)] group-hover:border-[var(--orange-accent)]/20 transition-all">
                      Following
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[40px] border border-[var(--border-light)] bg-white p-24 text-center shadow-sm">
            <div className="size-20 bg-[var(--background)] rounded-[28px] flex items-center justify-center text-[var(--text-secondary)] mb-8 border border-[var(--border-light)]">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
            </div>
            <h2 className="text-3xl font-bold text-[var(--foreground)] mb-3">Your stream is empty.</h2>
            <p className="text-lg text-[var(--text-secondary)] font-medium max-w-sm mx-auto mb-10">Discover new voices and creators on the home feed to build your collection.</p>
            <Link href="/" className="text-lg font-black text-[var(--foreground)] underline underline-offset-8 decoration-[var(--orange-accent)] decoration-4 hover:decoration-[var(--foreground)] transition-all">
              Go explore Orange
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
