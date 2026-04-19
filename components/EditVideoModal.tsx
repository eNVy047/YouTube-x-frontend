"use client";

import React, { useState } from "react";
import { studioApi } from "../lib/studio-api";

interface EditVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  video: {
    _id: string;
    title: string;
    description: string;
  };
}

const EditVideoModal: React.FC<EditVideoModalProps> = ({ isOpen, onClose, onSuccess, video }) => {
  const [title, setTitle] = useState(video.title);
  const [description, setDescription] = useState(video.description);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError("Title and description are required");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await studioApi.updateVideo(video._id, { title, description });
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to update video");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-[32px] p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-black text-slate-900">Edit video details</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-900 transition">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Title</label>
            <input
              type="text"
              placeholder="Title (required)"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 transition"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Description</label>
            <textarea
              placeholder="Tell viewers about your video"
              rows={5}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 transition resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {error && <p className="text-rose-500 text-sm font-medium text-center">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
               type="button"
               onClick={onClose}
               className="flex-1 h-14 rounded-2xl bg-white border border-slate-200 text-slate-900 font-black hover:bg-slate-50 transition"
            >
                Cancel
            </button>
            <button
                type="submit"
                disabled={loading}
                className="flex-[2] bg-slate-900 text-white font-black h-14 rounded-2xl hover:bg-slate-800 transition disabled:opacity-50 flex items-center justify-center"
            >
                {loading ? <div className="h-5 w-5 border-2 border-white/30 border-t-white animate-spin rounded-full" /> : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditVideoModal;
