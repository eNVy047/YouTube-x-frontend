"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import StatsCard from "../../components/StatsCard";
import { useAuth } from "../../context/AuthContext";
import { studioApi } from "../../lib/studio-api";
import Link from "next/link";
import Image from "next/image";
import { getUrlFromValue } from "../../lib/youtube-api";

export default function StudioPage() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [recentVideos, setRecentVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user) {
      loadDashboard();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, videosRes] = await Promise.all([
        studioApi.getStats(),
        studioApi.getVideos()
      ]);
      setStats(statsRes);
      setRecentVideos((videosRes || []).slice(0, 3));
    } catch (err) {
      console.error("Failed to load studio data", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="flex min-h-screen bg-[var(--background)]">
        <main className="flex-1 p-12 animate-pulse space-y-12">
          <div className="h-14 w-64 bg-[var(--border-light)]/40 rounded-3xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-40 bg-[var(--border-light)]/40 rounded-[40px]" />)}
          </div>
          <div className="h-96 bg-[var(--border-light)]/40 rounded-[40px]" />
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--background)] gap-6 p-6 text-center">
        <h2 className="text-4xl font-black text-[var(--foreground)]">Studio access restricted.</h2>
        <p className="text-lg text-[var(--text-secondary)] font-medium max-w-sm">Sign in with an authorized Orange account to manage your experiences.</p>
        <Link href="/auth?mode=login" className="px-10 py-4 bg-[var(--foreground)] text-white rounded-full font-black shadow-xl">Sign in to Orange</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-12">
      <div className="max-w-[1400px] mx-auto">
        <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <h1 className="text-5xl font-black tracking-tight text-[var(--foreground)]">Studio</h1>
            <p className="text-lg text-[var(--text-secondary)] font-medium mt-2">Design, curate, and scale your world-class experiences.</p>
          </div>
          <Link href="/upload" className="px-10 py-4 bg-[var(--foreground)] text-white rounded-full font-black hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-black/10 flex items-center gap-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg>
            Create New
          </Link>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <StatsCard 
            label="Tribe Size" 
            value={stats?.totalSubscribers || 0} 
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-[var(--orange-accent)]"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>}
          />
          <StatsCard 
            label="Total Impact" 
            value={stats?.totalViews?.toLocaleString() || 0} 
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-[var(--orange-accent)]"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>}
          />
          <StatsCard 
            label="Appreciation" 
            value={stats?.totalLikes?.toLocaleString() || 0} 
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-[var(--orange-accent)]"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3z"/></svg>}
          />
          <StatsCard 
            label="Library Growth" 
            value={stats?.totalVideos || 0} 
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-[var(--orange-accent)]"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Latest Videos */}
          <section className="lg:col-span-2 bg-white border border-[var(--border-light)] rounded-[40px] p-10 shadow-sm">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl font-black text-[var(--foreground)] tracking-tight">Latest Experiences</h2>
              <Link href="/studio/content" className="text-sm font-bold text-[var(--orange-accent)] hover:underline">View all uploads</Link>
            </div>

            <div className="space-y-6">
              {recentVideos.length > 0 ? (
                recentVideos.map((video) => (
                  <div key={video._id} className="flex items-center gap-8 p-6 rounded-[32px] border border-[var(--background)] hover:bg-[var(--background)] transition-all duration-500 group">
                    <div className="relative w-40 aspect-video rounded-2xl overflow-hidden bg-white border border-[var(--border-light)] shadow-sm shrink-0">
                      <Image 
                        src={getUrlFromValue(video.thumbnail) || ""} 
                        alt={video.title} 
                        fill 
                        className="object-cover transition duration-700 group-hover:scale-110" 
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-lg font-black text-[var(--foreground)] truncate group-hover:text-[var(--orange-accent)] transition-colors">{video.title}</h4>
                      <div className="flex items-center gap-4 mt-2 text-[11px] font-black text-[var(--text-secondary)] opacity-40 uppercase tracking-[2px]">
                        <span className="px-2 py-0.5 bg-white border border-[var(--border-light)] rounded-md text-[var(--foreground)]">{video.isPublished ? "Live" : "Draft"}</span>
                        <span>{new Date(video.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1">
                       <p className="text-lg font-black text-[var(--foreground)]">{video.likesCount}</p>
                       <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] opacity-40">Appreciation</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-24 flex flex-col items-center justify-center text-center">
                  <div className="size-20 rounded-[28px] bg-[var(--background)] flex items-center justify-center text-[var(--text-secondary)] mb-6 border border-[var(--border-light)]">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>
                  </div>
                  <h3 className="text-2xl font-black text-[var(--foreground)]">Ready to launch?</h3>
                  <p className="text-lg text-[var(--text-secondary)] font-medium mt-2 max-w-xs mx-auto mb-8">Your dashboard will come alive once you share your first experience.</p>
                  <Link href="/upload" className="text-lg font-black text-[var(--foreground)] underline underline-offset-8 decoration-[var(--orange-accent)] decoration-4 hover:decoration-[var(--foreground)] transition-all">Start creating →</Link>
                </div>
              )}
            </div>
          </section>

          {/* Quick Tips / Info */}
          <section className="bg-[var(--foreground)] rounded-[40px] p-12 text-white relative overflow-hidden shadow-2xl shadow-black/20">
             <div className="absolute top-0 right-0 size-80 bg-[var(--orange-accent)]/20 blur-[100px] -mr-40 -mt-40" />
             <p className="text-[11px] font-black text-[var(--orange-accent)] uppercase tracking-[4px] mb-8">Studio Insights</p>
             <h3 className="text-3xl font-black mb-10 leading-tight">Elevate your presence.</h3>
             <ul className="space-y-10">
                <li className="flex gap-6">
                   <div className="size-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 shadow-inner">✨</div>
                   <div>
                      <p className="text-lg font-black">Refined Titling</p>
                      <p className="text-[15px] text-white/50 mt-2 font-medium leading-relaxed">Provocative and clean titles increase discovery by 24% in the Orange ecosystem.</p>
                   </div>
                </li>
                <li className="flex gap-6">
                   <div className="size-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 shadow-inner">🖼️</div>
                   <div>
                      <p className="text-lg font-black">Visual Clarity</p>
                      <p className="text-[15px] text-white/50 mt-2 font-medium leading-relaxed">High-contrast, minimalist thumbnails are preferred by our mobile audience.</p>
                   </div>
                </li>
             </ul>
             
             <div className="mt-16 pt-12 border-t border-white/10">
                <p className="text-[11px] font-black text-white/40 uppercase tracking-[2px] mb-4">Support Hub</p>
                <Link href="/help" className="text-lg font-black text-white hover:text-[var(--orange-accent)] transition-all underline underline-offset-8 decoration-white/20 hover:decoration-[var(--orange-accent)]">Explore the Knowledge Base</Link>
             </div>
          </section>
        </div>
      </div>
    </div>
  );
}
