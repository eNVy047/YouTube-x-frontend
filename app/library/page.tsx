"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import { fetchWatchHistory, fetchUserPlaylists, fetchLikedVideos, getUrlFromValue, normalizeVideo, type NormalizedVideo } from "../../lib/youtube-api";
import Link from "next/link";
import Image from "next/image";
import CreatePlaylistModal from "../../components/CreatePlaylistModal";

export default function LibraryPage() {
  const { user, loading: authLoading } = useAuth();
  const [history, setHistory] = useState<NormalizedVideo[]>([]);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [likedVideos, setLikedVideos] = useState<NormalizedVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadLibraryData = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const [historyData, playlistsData, likedData] = await Promise.all([
        fetchWatchHistory(),
        fetchUserPlaylists(user._id),
        fetchLikedVideos()
      ]);
      setHistory((historyData || []).map(normalizeVideo).filter(v => v && v.id && !v.id.startsWith("unknown-")));
      setPlaylists(playlistsData || []);
      setLikedVideos((likedData || []).map((like: any) => normalizeVideo(like.likedVideo || like.video)).filter((v: { id: string; }) => v && v.id && !v.id.startsWith("unknown-")));
    } catch (err) {
      console.error("Failed to load library data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user?._id) {
      loadLibraryData();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [user, authLoading]);

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-12">
      <div className="mx-auto max-w-[1400px]">
        <header className="mb-12">
          <h1 className="text-5xl font-black tracking-tight text-[var(--foreground)]">Library</h1>
          <p className="text-lg text-[var(--text-secondary)] font-medium mt-2">Your collection of world-class experiences.</p>
        </header>

        {!user && !loading ? (
          <div className="flex flex-col items-center justify-center rounded-[40px] border border-[var(--border-light)] bg-white p-20 text-center shadow-sm">
            <h2 className="text-3xl font-bold text-[var(--foreground)] mb-3">Your library is waiting.</h2>
            <p className="text-lg text-[var(--text-secondary)] font-medium max-w-sm mx-auto mb-10">Sign in to sync your watch history and collections across all your devices.</p>
            <Link href="/auth" className="px-10 py-4 bg-[var(--foreground)] text-white rounded-full font-black hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/10">
              Sign in to Orange
            </Link>
          </div>
        ) : (
          <div className="space-y-20">
            {/* History Section */}
            <section>
              <div className="mb-8 flex items-end justify-between px-2">
                <div>
                  <h2 className="text-2xl font-black text-[var(--foreground)] tracking-tight">Recent Activity</h2>
                  <p className="text-[13px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mt-1 opacity-60">Watch History</p>
                </div>
                <Link href="/history" className="text-sm font-bold text-[var(--orange-accent)] hover:underline">See all activity</Link>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="animate-pulse space-y-4">
                      <div className="aspect-video bg-[var(--border-light)]/40 rounded-3xl" />
                      <div className="h-4 w-3/4 bg-[var(--border-light)]/40 rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : history.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {history.slice(0, 4).map((video) => (
                    <Link key={video.id} href={`/watch/${video.id}`} className="group space-y-4">
                      <div className="relative aspect-video rounded-[24px] overflow-hidden bg-white border border-[var(--border-light)] shadow-sm group-hover:shadow-xl group-hover:scale-[1.02] transition-all duration-500">
                        <Image src={video.thumbnailUrl || ""} alt={video.title} fill className="object-cover" />
                      </div>
                      <div className="px-1">
                        <h4 className="font-extrabold text-[var(--foreground)] line-clamp-1 text-sm group-hover:text-[var(--orange-accent)] transition-colors">{video.title}</h4>
                        <p className="text-[12px] font-bold text-[var(--text-secondary)] mt-1 opacity-60 uppercase tracking-tighter">{video.channelName}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-[32px] border border-dashed border-[var(--border-light)] p-12 text-center text-[var(--text-secondary)] font-medium">
                  Your activity stream is currently empty.
                </div>
              )}
            </section>

            {/* Liked Videos Section */}
            <section>
              <div className="mb-8 flex items-end justify-between px-2">
                <div>
                  <h2 className="text-2xl font-black text-[var(--foreground)] tracking-tight">Showcase</h2>
                  <p className="text-[13px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mt-1 opacity-60">Liked Content</p>
                </div>
                <Link href="/liked-videos" className="text-sm font-bold text-[var(--orange-accent)] hover:underline">View all</Link>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="animate-pulse space-y-4">
                      <div className="aspect-video bg-[var(--border-light)]/40 rounded-3xl" />
                      <div className="h-4 w-3/4 bg-[var(--border-light)]/40 rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : likedVideos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {likedVideos.slice(0, 4).map((video) => (
                    <Link key={video.id} href={`/watch/${video.id}`} className="group space-y-4">
                      <div className="relative aspect-video rounded-[24px] overflow-hidden bg-white border border-[var(--border-light)] shadow-sm group-hover:shadow-xl group-hover:scale-[1.02] transition-all duration-500">
                        <Image src={video.thumbnailUrl || ""} alt={video.title} fill className="object-cover" />
                      </div>
                      <div className="px-1">
                        <h4 className="font-extrabold text-[var(--foreground)] line-clamp-1 text-sm group-hover:text-[var(--orange-accent)] transition-colors">{video.title}</h4>
                        <p className="text-[12px] font-bold text-[var(--text-secondary)] mt-1 opacity-60 uppercase tracking-tighter">{video.channelName}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-[32px] border border-dashed border-[var(--border-light)] p-12 text-center text-[var(--text-secondary)] font-medium">
                  Show some love to videos to see them here.
                </div>
              )}
            </section>

            {/* Playlists Section */}
            <section>
              <div className="mb-8 flex items-end justify-between px-2">
                <div>
                  <h2 className="text-2xl font-black text-[var(--foreground)] tracking-tight">Pinned Lists</h2>
                  <p className="text-[13px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mt-1 opacity-60">Collections</p>
                </div>
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="text-sm font-black text-[var(--orange-accent)] hover:underline"
                >
                  Create New List
                </button>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-40 rounded-[32px] bg-[var(--border-light)]/40 animate-pulse" />
                  ))}
                </div>
              ) : playlists.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {playlists.map((playlist) => (
                    <Link key={playlist._id} href={`/playlist/${playlist._id}`} className="relative h-48 rounded-[32px] bg-white border border-[var(--border-light)] overflow-hidden shadow-sm group hover:shadow-2xl transition-all duration-500">
                      <div className="absolute inset-0 bg-gradient-to-br from-[var(--orange-accent)]/10 to-transparent group-hover:from-[var(--orange-accent)]/20 transition-all" />
                      <div className="absolute inset-0 p-8 flex flex-col justify-end">
                        <h4 className="text-xl font-black text-[var(--foreground)] line-clamp-1">{playlist.name}</h4>
                        <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-[2px] mt-2 opacity-60">{playlist.totalVideos || 0} Experiences</p>
                      </div>
                      <div className="absolute top-8 right-8 size-10 rounded-full bg-white shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 scale-50 group-hover:scale-100">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-[var(--orange-accent)]"><path d="m9 18 6-6-6-6" /></svg>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-[32px] border border-dashed border-[var(--border-light)] p-12 text-center text-[var(--text-secondary)] font-medium">
                  Start building your collections.
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <CreatePlaylistModal 
        isOpen={showCreateModal} 
        onClose={() => setShowCreateModal(false)} 
        onSuccess={loadLibraryData}
      />
    </div>
  );
}
