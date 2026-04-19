"use client";

import React, { useState, useEffect } from "react";
import { playlistApi } from "../lib/playlist-api";
import { useAuth } from "../context/AuthContext";
import CreatePlaylistModal from "./CreatePlaylistModal";

interface SaveToPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoId: string;
}

const SaveToPlaylistModal: React.FC<SaveToPlaylistModalProps> = ({ isOpen, onClose, videoId }) => {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedPlaylists, setSelectedPlaylists] = useState<string[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && user?._id) {
      loadPlaylists();
    }
  }, [isOpen, user]);

  const loadPlaylists = async () => {
    setLoading(true);
    try {
      const res = await playlistApi.getUserPlaylists(user!._id);
      setPlaylists(res || []);
      
      // Analyze which playlists already have this video
      const alreadyIn = res
        .filter((p: any) => p.videos?.some((v: any) => v === videoId || v._id === videoId))
        .map((p: any) => p._id);
      setSelectedPlaylists(alreadyIn);
    } catch (err) {
      console.error("Failed to load user playlists", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (playlistId: string) => {
    const isAdding = !selectedPlaylists.includes(playlistId);
    setProcessingId(playlistId);
    
    try {
      if (isAdding) {
        await playlistApi.addVideoToPlaylist(videoId, playlistId);
        setSelectedPlaylists(prev => [...prev, playlistId]);
      } else {
        await playlistApi.removeVideoFromPlaylist(videoId, playlistId);
        setSelectedPlaylists(prev => prev.filter(id => id !== playlistId));
      }
    } catch (err) {
      console.error("Failed to update playlist", err);
    } finally {
      setProcessingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={onClose} />
        
        <div className="relative w-full max-w-sm bg-white/90 border border-[var(--border-light)] rounded-[32px] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300 backdrop-blur-2xl">
          <div className="flex items-center justify-between p-8 border-b border-[var(--border-light)]">
            <div>
              <h2 className="text-2xl font-black text-[var(--foreground)] tracking-tight">Curate</h2>
              <p className="text-[10px] font-black text-[var(--orange-accent)] uppercase tracking-widest mt-0.5">Orange Ecosystem</p>
            </div>
            <button onClick={onClose} className="p-2 text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:bg-black/5 rounded-full transition">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto p-4 custom-scrollbar">
            {loading ? (
              <div className="space-y-4 py-4 px-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center gap-4 animate-pulse">
                    <div className="size-6 bg-[var(--background)] rounded-lg" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 w-1/2 bg-[var(--background)] rounded-full" />
                      <div className="h-3 w-1/4 bg-[var(--background)] rounded-full opacity-50" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-1">
                {/* Watch Later System Playlist */}
                <label className="flex items-center gap-4 p-4 rounded-2xl hover:bg-black/5 cursor-pointer transition-all group active:scale-95">
                  <div className="relative flex items-center justify-center">
                    <input 
                      type="checkbox" 
                      className="peer sr-only"
                      checked={selectedPlaylists.includes("watch-later") || playlists.some(p => p.name === "Watch Later" && selectedPlaylists.includes(p._id))}
                      onChange={() => {
                        const watchLaterPlaylist = playlists.find(p => p.name === "Watch Later");
                        handleToggle(watchLaterPlaylist?._id || "watch-later");
                      }}
                      disabled={processingId === "watch-later" || (playlists.find(p => p.name === "Watch Later") && processingId === playlists.find(p => p.name === "Watch Later")._id)}
                    />
                    <div className="size-7 rounded-xl border-2 border-[var(--border-light)] bg-white peer-checked:bg-[var(--orange-accent)] peer-checked:border-[var(--orange-accent)] transition-all flex items-center justify-center shadow-sm">
                      {(processingId === "watch-later" || (playlists.find(p => p.name === "Watch Later") && processingId === playlists.find(p => p.name === "Watch Later")._id)) ? (
                         <div className="size-3.5 border-2 border-white/30 border-t-white animate-spin rounded-full" />
                      ) : (
                        <svg className="size-4 text-white opacity-0 peer-checked:opacity-100 transition-all scale-50 peer-checked:scale-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-base font-black text-[var(--foreground)]">Watch Later</span>
                    <span className="text-[10px] font-black text-[var(--orange-accent)] uppercase tracking-tight opacity-60">Personal Archive</span>
                  </div>
                </label>

                <div className="h-px bg-[var(--border-light)] mx-4 my-2 opacity-50" />

                {playlists.filter(p => p.name !== "Watch Later").map(playlist => (
                  <label 
                    key={playlist._id} 
                    className="flex items-center gap-4 p-4 rounded-2xl hover:bg-black/5 cursor-pointer transition-all group active:scale-95"
                  >
                    <div className="relative flex items-center justify-center">
                      <input 
                        type="checkbox" 
                        className="peer sr-only"
                        checked={selectedPlaylists.includes(playlist._id)}
                        onChange={() => handleToggle(playlist._id)}
                        disabled={processingId === playlist._id}
                      />
                      <div className="size-7 rounded-xl border-2 border-[var(--border-light)] bg-white peer-checked:bg-[var(--orange-accent)] peer-checked:border-[var(--orange-accent)] transition-all flex items-center justify-center shadow-sm">
                        {processingId === playlist._id ? (
                           <div className="size-3.5 border-2 border-white/30 border-t-white animate-spin rounded-full" />
                        ) : (
                          <svg className="size-4 text-white opacity-0 peer-checked:opacity-100 transition-all scale-50 peer-checked:scale-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-base font-bold text-[var(--foreground)] decoration-[var(--orange-accent)] group-hover:underline underline-offset-4 decoration-2">{playlist.name}</span>
                      <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-tight opacity-40">
                        {playlist.isPrivate ? "Private" : "Public"} • {playlist.videos?.length || 0} items
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 bg-[var(--background)]/30 border-t border-[var(--border-light)]">
            <button 
              onClick={() => setShowCreate(true)}
              className="w-full flex items-center justify-center gap-3 py-4 rounded-[20px] bg-white border border-[var(--border-light)] hover:bg-white hover:shadow-xl hover:shadow-black/[0.03] text-sm font-black text-[var(--foreground)] transition-all active:scale-95"
            >
              <div className="size-6 bg-[var(--orange-accent)] text-white rounded-lg flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg>
              </div>
              New Collection
            </button>
          </div>
        </div>
      </div>

      <CreatePlaylistModal 
        isOpen={showCreate} 
        onClose={() => setShowCreate(false)} 
        onSuccess={loadPlaylists}
      />
    </>
  );
};

export default SaveToPlaylistModal;
