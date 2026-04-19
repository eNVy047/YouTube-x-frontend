"use client";

import React, { useState, useRef } from "react";
import { studioApi } from "../lib/studio-api";

interface UploadVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CATEGORIES = [
  "All", "Music", "Gaming", "Tech", "Design", "News", "Education", "Travel", "Sports", "Food"
];

const UploadVideoModal: React.FC<UploadVideoModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Tech");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !videoFile || !thumbnailFile) {
      setError("Please fill in all required fields and select files.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await studioApi.publishVideo({
        title,
        description,
        category,
        videoFile,
        thumbnail: thumbnailFile,
      });
      onSuccess?.();
      onClose();
      // Reset state
      setTitle("");
      setDescription("");
      setVideoFile(null);
      setThumbnailFile(null);
    } catch (err: any) {
      setError(err.message || "Failed to upload video");
    } finally {
      setLoading(false);
    }
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
      if (!title) setTitle(e.target.files[0].name.split(".")[0]);
    }
  };

  const handleThumbSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setThumbnailFile(e.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full max-w-2xl bg-white/90 border border-[var(--border-light)] rounded-[48px] p-10 shadow-2xl animate-in fade-in zoom-in duration-300 overflow-y-auto max-h-[90vh] backdrop-blur-2xl">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-black text-[var(--foreground)] tracking-tight">New Discovery</h2>
            <p className="text-sm font-bold text-[var(--text-secondary)] mt-1 opacity-60 uppercase tracking-widest">Orange Studio</p>
          </div>
          <button onClick={onClose} className="p-3 text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:bg-black/5 rounded-full transition">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* File Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div 
               onClick={() => videoInputRef.current?.click()}
               className={`h-48 border-2 border-dashed rounded-[32px] flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-500 group ${videoFile ? "border-[var(--orange-accent)] bg-[var(--orange-accent)]/[0.02] shadow-inner" : "border-[var(--border-light)] hover:border-[var(--orange-accent)]/50 bg-white shadow-sm hover:shadow-2xl hover:shadow-black/[0.02]"}`}
             >
                <div className={`p-4 rounded-2xl transition-all duration-500 ${videoFile ? "bg-[var(--orange-accent)] text-white scale-110 shadow-xl shadow-[var(--orange-accent)]/20" : "bg-[var(--background)] text-[var(--text-secondary)] opacity-40 shadow-inner group-hover:opacity-100 group-hover:scale-110 group-hover:bg-white"}`}>
                   <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5-5 5 5M12 5v12"/></svg>
                </div>
                <div className="text-center">
                   <p className="text-sm font-black text-[var(--foreground)] truncate max-w-[180px]">{videoFile ? videoFile.name : "Select Video"}</p>
                   {!videoFile && <p className="text-[10px] text-[var(--text-secondary)] font-black uppercase tracking-widest mt-1.5 opacity-60">HQ Preferred</p>}
                </div>
                <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={handleVideoSelect} />
             </div>

             <div 
               onClick={() => thumbInputRef.current?.click()}
               className={`h-48 border-2 border-dashed rounded-[32px] flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-500 overflow-hidden group ${thumbnailFile ? "border-[var(--orange-accent)] bg-black/5" : "border-[var(--border-light)] hover:border-[var(--orange-accent)]/50 bg-white shadow-sm hover:shadow-2xl hover:shadow-black/[0.02]"}`}
             >
                {thumbnailFile ? (
                   <div className="size-full p-2">
                       <img 
                         src={URL.createObjectURL(thumbnailFile)} 
                         alt="Preview" 
                         className="size-full object-cover rounded-[24px] shadow-sm transform group-hover:scale-110 transition-transform duration-1000"
                       />
                   </div>
                ) : (
                  <>
                    <div className="p-4 rounded-2xl bg-[var(--background)] text-[var(--text-secondary)] opacity-40 shadow-inner group-hover:opacity-100 group-hover:scale-110 group-hover:bg-white transition-all duration-500">
                       <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7M16 5V3M21 8h-2M15 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>
                    </div>
                    <div className="text-center">
                       <p className="text-sm font-black text-[var(--foreground)]">Feature Image</p>
                       <p className="text-[10px] text-[var(--text-secondary)] font-black uppercase tracking-widest mt-1.5 opacity-60">Visual Identity</p>
                    </div>
                  </>
                )}
                <input type="file" ref={thumbInputRef} className="hidden" accept="image/*" onChange={handleThumbSelect} />
             </div>
          </div>

          <div className="space-y-6">
             <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">Discovery Title</label>
                <input
                  type="text"
                  placeholder="Give it a name"
                  className="w-full bg-[var(--background)]/50 border border-[var(--border-light)] rounded-2xl px-6 py-4 text-lg font-bold text-[var(--foreground)] focus:outline-none focus:ring-4 focus:ring-[var(--orange-accent)]/10 focus:border-[var(--orange-accent)] transition-all shadow-sm"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
             </div>

             <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">Context</label>
                <textarea
                  placeholder="Share the story..."
                  rows={3}
                  className="w-full bg-[var(--background)]/50 border border-[var(--border-light)] rounded-2xl px-6 py-4 text-lg font-medium text-[var(--foreground)] focus:outline-none focus:ring-4 focus:ring-[var(--orange-accent)]/10 focus:border-[var(--orange-accent)] transition-all resize-none shadow-sm"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
             </div>

             <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">Category</label>
                <div className="relative">
                    <select 
                      className="w-full bg-[var(--background)]/50 border border-[var(--border-light)] rounded-2xl px-6 py-4 text-lg font-bold text-[var(--foreground)] focus:outline-none focus:ring-4 focus:ring-[var(--orange-accent)]/10 focus:border-[var(--orange-accent)] transition-all appearance-none shadow-sm"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--text-secondary)]">
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                </div>
             </div>
          </div>

          {error && <p className="text-rose-500 text-sm font-bold text-center animate-in shake duration-500">{error}</p>}

          <div className="flex gap-4 pt-4">
            <button
               type="button"
               onClick={onClose}
               className="flex-1 h-16 rounded-[24px] bg-[var(--background)] text-[var(--foreground)] font-black hover:bg-black/5 transition-all shadow-sm active:scale-95"
            >
                Later
            </button>
            <button
                type="submit"
                disabled={loading}
                className="flex-[2] bg-[var(--foreground)] text-white font-black h-16 rounded-[24px] hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-2xl shadow-black/10"
            >
                {loading ? (
                    <>
                        <div className="h-5 w-5 border-2 border-white/30 border-t-white animate-spin rounded-full" />
                        <span>Synchronizing...</span>
                    </>
                ) : (
                    <>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 7-7 7 7M12 5v14"/></svg>
                        <span>Publish Discovery</span>
                    </>
                )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadVideoModal;
