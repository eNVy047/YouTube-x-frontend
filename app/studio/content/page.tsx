"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "../../../components/Sidebar";
import { useAuth } from "../../../context/AuthContext";
import { studioApi } from "../../../lib/studio-api";
import { getUrlFromValue } from "../../../lib/youtube-api";
import Link from "next/link";
import Image from "next/image";
import EditVideoModal from "../../../components/EditVideoModal";

export default function StudioContentPage() {
  const { user, loading: authLoading } = useAuth();
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingVideo, setEditingVideo] = useState<any>(null);

  useEffect(() => {
    if (!authLoading && user) {
      loadVideos();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const res = await studioApi.getVideos();
      setVideos(res || []);
    } catch (err) {
      console.error("Failed to load videos", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async (videoId: string) => {
    try {
      await studioApi.togglePublishStatus(videoId);
      setVideos(prev => prev.map(v => 
        v._id === videoId ? { ...v, isPublished: !v.isPublished } : v
      ));
    } catch (err) {
      alert("Failed to toggle publish status");
    }
  };

  const handleDelete = async (videoId: string) => {
    if (!confirm("Are you sure you want to delete this video permanently?")) return;
    try {
      await studioApi.deleteVideo(videoId);
      setVideos(prev => prev.filter(v => v._id !== videoId));
    } catch (err) {
      alert("Failed to delete video");
    }
  };

  if (loading || authLoading) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar hideOnMobile />
        <main className="flex-1 p-8 animate-pulse">
           <div className="h-10 w-64 bg-slate-200 rounded-full mb-12" />
           <div className="space-y-4">
              {[1,2,3,4,5].map(i => <div key={i} className="h-20 bg-slate-200 rounded-2xl" />)}
           </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar hideOnMobile />
      
      <main className="flex-1 p-4 md:p-8 max-w-7xl">
        <div className="mb-10">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Management</p>
          <h1 className="text-4xl font-black text-slate-900">Channel Content</h1>
        </div>

        <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Video</th>
                  <th className="px-6 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Visibility</th>
                  <th className="px-6 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</th>
                  <th className="px-6 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Likes</th>
                  <th className="px-6 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {videos.length > 0 ? (
                  videos.map((video) => (
                    <tr key={video._id} className="group hover:bg-slate-50 transition duration-200">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="relative w-28 aspect-video rounded-xl overflow-hidden bg-slate-100 shrink-0">
                            <Image 
                              src={getUrlFromValue(video.thumbnail) || ""} 
                              alt={video.title} 
                              fill 
                              className="object-cover" 
                            />
                          </div>
                          <div className="min-w-0 max-w-xs">
                             <p className="font-bold text-slate-900 truncate group-hover:text-blue-600 transition">{video.title}</p>
                             <p className="text-xs text-slate-400 truncate mt-0.5">{video.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                         <div className="flex items-center gap-2">
                           {video.isPublished ? (
                             <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase">
                               <div className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                               Published
                             </span>
                           ) : (
                             <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-black uppercase">
                               <div className="size-1.5 rounded-full bg-slate-400" />
                               Draft
                             </span>
                           )}
                         </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs font-bold text-slate-500">
                          {video.createdAt.year}-{video.createdAt.month}-{video.createdAt.day}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs font-black text-slate-900">{video.likesCount}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition duration-200">
                          <button 
                            onClick={() => setEditingVideo(video)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition"
                            title="Edit"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                          </button>
                          <button 
                            onClick={() => handleTogglePublish(video._id)}
                            className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition"
                            title={video.isPublished ? "Unpublish" : "Publish"}
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M2.5 13a10 10 0 1 0 20 0 10 10 0 1 0-20 0z" /><path d="m9 13 2 2 4-4" /></svg>
                          </button>
                          <button 
                            onClick={() => handleDelete(video._id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                            title="Delete"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic">
                       No videos found. Upload something to get started!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {editingVideo && (
        <EditVideoModal 
          isOpen={true} 
          onClose={() => setEditingVideo(null)} 
          onSuccess={loadVideos} 
          video={editingVideo}
        />
      )}
    </div>
  );
}
