"use client";

import React, { useState } from "react";
import { playlistApi } from "../lib/playlist-api";

interface CreatePlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CreatePlaylistModal: React.FC<CreatePlaylistModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) {
      setError("Name and description are required");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await playlistApi.createPlaylist({ name, description, isPrivate });
      onSuccess?.();
      onClose();
      // Reset form
      setName("");
      setDescription("");
      setIsPrivate(true);
    } catch (err: any) {
      setError(err.message || "Failed to create playlist");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-white border border-[var(--border-light)] rounded-[40px] p-10 shadow-[0_50px_100px_rgba(0,0,0,0.2)] animate-in fade-in zoom-in duration-300">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-black text-[var(--foreground)] tracking-tight">New Collection</h2>
            <p className="text-[11px] font-black text-[var(--orange-accent)] uppercase tracking-widest mt-1">Curate your world</p>
          </div>
          <button onClick={onClose} className="p-3 text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:bg-[var(--background)] rounded-full transition-all">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-3">
            <label className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[2px] ml-1">Identity</label>
            <input
              type="text"
              placeholder="Collection name"
              className="w-full bg-[var(--background)] border border-transparent rounded-[24px] px-6 py-5 text-lg font-black text-[var(--foreground)] focus:bg-white focus:border-[var(--orange-accent)] focus:ring-4 focus:ring-[var(--orange-accent)]/10 outline-none transition-all placeholder:text-[var(--text-secondary)]/30"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div className="space-y-3">
            <label className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[2px] ml-1">Context</label>
            <textarea
              placeholder="Briefly describe the theme"
              rows={3}
              className="w-full bg-[var(--background)] border border-transparent rounded-[24px] px-6 py-5 text-base font-semibold text-[var(--foreground)] focus:bg-white focus:border-[var(--orange-accent)] focus:ring-4 focus:ring-[var(--orange-accent)]/10 outline-none transition-all resize-none placeholder:text-[var(--text-secondary)]/30"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between p-6 bg-[var(--background)] rounded-[28px] border border-transparent hover:border-[var(--border-light)] transition-all">
            <div className="flex flex-col">
              <span className="text-sm font-black text-[var(--foreground)]">Private Collection</span>
              <span className="text-[11px] font-bold text-[var(--text-secondary)] opacity-60">Visible only to you</span>
            </div>
            <button
              type="button"
              className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-4 border-transparent transition-colors duration-300 ease-in-out focus:outline-none ${isPrivate ? "bg-[var(--orange-accent)]" : "bg-black/10"}`}
              onClick={() => setIsPrivate(!isPrivate)}
            >
              <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-xl transition-all duration-300 ease-in-out ${isPrivate ? "translate-x-6" : "translate-x-0"}`} />
            </button>
          </div>

          {error && (
             <div className="p-4 bg-rose-50 rounded-2xl text-rose-500 text-sm font-black text-center animate-in fade-in slide-in-from-top-2">
                {error}
             </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--foreground)] text-white font-black h-16 rounded-[24px] hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-black/10 disabled:opacity-50 flex items-center justify-center text-lg"
            >
              {loading ? <div className="h-6 w-6 border-3 border-white/30 border-t-white animate-spin rounded-full" /> : "Establish Collection"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePlaylistModal;
