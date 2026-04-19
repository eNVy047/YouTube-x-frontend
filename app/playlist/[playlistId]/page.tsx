"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "../../../components/Sidebar";
import { useAuth } from "../../../context/AuthContext";
import { playlistApi } from "../../../lib/playlist-api";
import { normalizeVideo, type NormalizedVideo, getUrlFromValue } from "../../../lib/youtube-api";
import Link from "next/link";
import Image from "next/image";

export default function PlaylistPage() {
  const { playlistId } = useParams() as { playlistId: string };
  const { user } = useAuth();
  const router = useRouter();
  
  const [playlist, setPlaylist] = useState<any>(null);
  const [videos, setVideos] = useState<NormalizedVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPlaylist = async () => {
    setLoading(true);
    try {
      const data = await playlistApi.getPlaylistById(playlistId);
      setPlaylist(data);
      setVideos((data.videos || []).map(normalizeVideo));
    } catch (err: any) {
      setError(err.message || "Failed to load playlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (playlistId) {
      loadPlaylist();
    }
  }, [playlistId]);

  const handleRemoveVideo = async (videoId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await playlistApi.removeVideoFromPlaylist(videoId, playlistId);
      setVideos(prev => prev.filter(v => v.id !== videoId));
      setPlaylist((prev: any) => ({
        ...prev,
        totalVideos: (prev.totalVideos || 1) - 1
      }));
    } catch (err) {
      alert("Failed to remove video");
    }
  };

  const handleDeletePlaylist = async () => {
    if (!confirm("Are you sure you want to delete this playlist?")) return;
    try {
      await playlistApi.deletePlaylist(playlistId);
      router.push("/library");
    } catch (err) {
      alert("Failed to delete playlist");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-white">
        <Sidebar hideOnMobile />
        <div className="flex-1 p-8 flex animate-pulse gap-8">
           <div className="w-80 h-[500px] bg-slate-100 rounded-[32px]" />
           <div className="flex-1 space-y-4">
              {[1,2,3,4].map(i => <div key={i} className="h-24 bg-slate-100 rounded-2xl w-full" />)}
           </div>
        </div>
      </div>
    );
  }

  if (error || !playlist) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <h2 className="text-2xl font-bold text-slate-900">{error || "Playlist not found"}</h2>
        <Link href="/library" className="bg-slate-950 text-white px-6 py-2 rounded-full font-bold">Back to Library</Link>
      </div>
    );
  }

  const isOwner = user?._id === playlist.owner?._id;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8 md:px-6">
        <Sidebar hideOnMobile />

        <main className="flex-1 flex flex-col md:flex-row gap-8">
          {/* Playlist Sidebar/Header */}
          <div className="w-full md:w-80 shrink-0">
            <div className="sticky top-8 bg-slate-900 rounded-[32px] p-8 text-white shadow-2xl overflow-hidden relative group">
              {/* Artistic Background Mesh */}
              <div className="absolute inset-0 bg-linear-to-br from-blue-600/20 to-purple-600/20 -z-10 group-hover:scale-110 transition duration-1000" />
              
              <div className="relative aspect-video rounded-2xl bg-slate-800 mb-6 overflow-hidden shadow-lg border border-white/10 flex items-center justify-center">
                {videos.length > 0 && videos[0].thumbnailUrl ? (
                  <Image src={videos[0].thumbnailUrl} alt={playlist.name} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-linear-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-slate-600"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="m4.8 15 3.5-3.5 1.2 1.2 3.5-3.5 6.2 6.2" /><circle cx="9" cy="9" r="2" /></svg>
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" className="text-white"><path d="m7 4 12 8-12 8V4z" /></svg>
                </div>
              </div>

              <h1 className="text-2xl font-black mb-2 line-clamp-2">{playlist.name}</h1>
              <div className="flex flex-col gap-1 mb-6">
                <span className="text-xs font-bold text-white/60 uppercase tracking-widest">
                  {playlist.isPrivate ? "Private" : "Public"} • {playlist.totalVideos || 0} videos
                </span>
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">
                  Updated {new Date(playlist.updatedAt).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center gap-3 mb-8">
                <div className="size-8 rounded-full bg-slate-800 overflow-hidden border border-white/20">
                  {playlist.owner?.avatar ? (
                    <img 
                      src={getUrlFromValue(playlist.owner.avatar) || "https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&q=80&w=100"} 
                      className="size-full object-cover" 
                      alt="Avatar"
                    />
                  ) : (
                    <div className="size-full bg-blue-600 flex items-center justify-center text-[10px] font-black uppercase">{playlist.owner?.fullName?.[0] || "?"}</div>
                  )}
                </div>
                <span className="text-sm font-bold truncate">{playlist.owner?.fullName || "Creator"}</span>
              </div>

              <p className="text-sm text-white/70 mb-8 italic line-clamp-3">"{playlist.description}"</p>

              <div className="flex gap-3">
                <button className="flex-1 h-12 rounded-2xl bg-white text-slate-900 font-black hover:bg-slate-100 transition flex items-center justify-center gap-2">
                   <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="m7 4 12 8-12 8V4z" /></svg>
                   Play
                </button>
                {isOwner && (
                  <button onClick={handleDeletePlaylist} className="size-12 rounded-2xl bg-white/10 hover:bg-rose-500/20 hover:text-rose-400 transition flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Videos List */}
          <div className="flex-1 space-y-4">
             {videos.length > 0 ? (
                videos.map((video, idx) => (
                <div key={video.id + idx} className="group relative flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-3xl hover:shadow-xl hover:border-slate-300 transition-all duration-300">
                  <div className="text-xs font-black text-slate-300 w-4 pl-2 group-hover:text-slate-900 transition">{idx + 1}</div>
                  
                  <Link href={`/watch/${video.id}`} className="flex flex-1 items-center gap-4">
                    <div className="relative w-40 aspect-video rounded-2xl overflow-hidden shrink-0 bg-slate-100">
                      <Image 
                        src={video.thumbnailUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800"} 
                        alt={video.title} 
                        fill 
                        className="object-cover group-hover:scale-110 transition duration-500" 
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-extrabold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition">{video.title}</h3>
                      <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-tighter">{video.channelName}</p>
                    </div>
                  </Link>

                  {isOwner && (
                    <button 
                      onClick={(e) => handleRemoveVideo(video.id, e)}
                      className="p-3 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all duration-300"
                      title="Remove from playlist"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12" /></svg>
                    </button>
                  )}
                </div>
               ))
             ) : (
               <div className="h-64 flex flex-col items-center justify-center bg-white rounded-[32px] border-2 border-dashed border-slate-200 text-slate-400">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-4"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="m4.8 15 3.5-3.5 1.2 1.2 3.5-3.5 6.2 6.2" /><circle cx="9" cy="9" r="2" /></svg>
                  <p className="font-bold">This playlist is empty</p>
                  <Link href="/" className="text-sm font-bold text-blue-600 mt-2 hover:underline">Go find some videos!</Link>
               </div>
             )}
          </div>
        </main>
      </div>
    </div>
  );
}
