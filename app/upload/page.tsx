"use client";

import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { uploadFileWithProgress } from "../../lib/upload-utils";
import { useRouter } from "next/navigation";
import SettingsSidebar from "../../components/SettingsSidebar";
import "./upload.css";

const categories = ["Music", "Gaming", "Tech", "Design", "Education", "News", "Sports", "Food", "Lifestyle"];

const UploadPage = () => {
  const { user } = useAuth();
  const router = useRouter();

  // File States
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  // Metadata States
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [tags, setTags] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [isForKids, setIsForKids] = useState(false);

  // Status States
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"idle" | "uploading" | "processing" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) {
      router.push("/auth?mode=login");
    }
  }, [user, router]);

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith("video/")) {
        setVideoFile(file);
        if (title === "") setTitle(file.name.replace(/\.[^/.]+$/, ""));
      } else {
        setError("Please select a valid video file.");
      }
    }
  };

  const handleThumbnailSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePublish = async () => {
    if (!videoFile || !thumbnailFile || !title || !description || !category) {
      setError("Provide a video, thumbnail, and complete all fields to publish.");
      return;
    }

    setError("");
    setUploading(true);
    setStatus("uploading");
    setProgress(0);

    const formData = new FormData();
    formData.append("videoFile", videoFile);
    formData.append("thumbnail", thumbnailFile);
    formData.append("title", title);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("tags", tags);
    formData.append("visibility", visibility);
    formData.append("isForKids", String(isForKids));

    const apiUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000/api/v1"}/videos`;

    uploadFileWithProgress({
      url: apiUrl,
      formData,
      onProgress: (ev) => {
        setProgress(ev.percentage);
        if (ev.percentage === 100) {
          setStatus("processing");
        }
      },
      onSuccess: () => {
        setStatus("success");
        setTimeout(() => {
          router.push("/");
        }, 2000);
      },
      onError: (err) => {
        setStatus("error");
        
        // Extract the most descriptive error message possible
        let message = "Publishing failed. Please check your connection.";
        if (typeof err === "string") {
          message = err;
        } else if (err?.message) {
          message = err.message;
        } else if (typeof err === "object") {
          message = JSON.stringify(err);
        }

        setError(message);
        setUploading(false);
      },
    });
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto flex max-w-[1400px] gap-8 px-6 py-12">
        <SettingsSidebar />

        <main className="flex-1 min-w-0">
          <header className="mb-12 flex items-end justify-between">
            <div className="space-y-2">
              <h1 className="text-5xl font-black tracking-tight text-[var(--foreground)]">New Experience</h1>
              <p className="text-lg text-[var(--text-secondary)] font-medium">Broadcast your discovery to the Orange ecosystem.</p>
            </div>
            {videoFile && !uploading && status !== "success" && (
              <button 
                onClick={handlePublish}
                className="px-10 py-5 bg-[var(--foreground)] text-white text-lg font-black rounded-full shadow-2xl shadow-black/10 hover:scale-[1.03] active:scale-95 transition-all animate-in fade-in slide-in-from-right-4 duration-500"
              >
                Publish Now
              </button>
            )}
          </header>

          <div className="rounded-[48px] border border-[var(--border-light)] bg-white/50 p-8 md:p-12 shadow-2xl shadow-black/[0.02] backdrop-blur-3xl animate-in fade-in zoom-in-95 duration-1000">
             {status === "success" ? (
               <div className="flex flex-col items-center justify-center py-32 text-center">
                  <div className="size-24 bg-[var(--orange-accent)] text-white rounded-[32px] flex items-center justify-center mb-8 shadow-2xl shadow-[var(--orange-accent)]/30 animate-bounce">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <h3 className="text-4xl font-black text-[var(--foreground)] tracking-tight">Your discovery is live.</h3>
                  <p className="text-xl text-[var(--text-secondary)] mt-3 font-medium">Redirecting you to the home feed now.</p>
               </div>
             ) : (
               <div className="grid gap-16 lg:grid-cols-[1.2fr_1fr]">
                  {/* Form Column */}
                  <div className="space-y-10">
                     <div className="space-y-3">
                        <label className="text-xs font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] ml-1">Title</label>
                        <input
                           type="text"
                           placeholder="What should we call this discovery?"
                           className="w-full rounded-3xl border border-[var(--border-light)] bg-white px-6 py-5 text-xl font-bold text-[var(--foreground)] outline-none focus:ring-4 focus:ring-[var(--orange-accent)]/10 focus:border-[var(--orange-accent)] transition-all shadow-sm"
                           value={title}
                           onChange={(e) => setTitle(e.target.value)}
                        />
                     </div>

                     <div className="space-y-3">
                        <label className="text-xs font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] ml-1">Context</label>
                        <textarea
                           rows={8}
                           placeholder="Share the story behind this video..."
                           className="w-full rounded-[32px] border border-[var(--border-light)] bg-white px-6 py-5 text-lg font-medium text-[var(--foreground)] outline-none focus:ring-4 focus:ring-[var(--orange-accent)]/10 focus:border-[var(--orange-accent)] transition-all resize-none shadow-sm"
                           value={description}
                           onChange={(e) => setDescription(e.target.value)}
                        />
                     </div>

                     <div className="grid gap-6 sm:grid-cols-2">
                        <div className="space-y-3">
                           <label className="text-xs font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] ml-1">Category</label>
                           <div className="relative">
                               <select 
                                  className="w-full appearance-none rounded-3xl border border-[var(--border-light)] bg-white px-6 py-5 text-lg font-bold text-[var(--foreground)] outline-none focus:ring-4 focus:ring-[var(--orange-accent)]/10 focus:border-[var(--orange-accent)] transition-all shadow-sm"
                                  value={category}
                                  onChange={(e) => setCategory(e.target.value)}
                               >
                                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                               </select>
                               <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--text-secondary)]">
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m6 9 6 6 6-6"/></svg>
                               </div>
                           </div>
                        </div>
                        <div className="space-y-3">
                           <label className="text-xs font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] ml-1">Visibility</label>
                           <div className="relative">
                               <select 
                                  className="w-full appearance-none rounded-3xl border border-[var(--border-light)] bg-white px-6 py-5 text-lg font-bold text-[var(--foreground)] outline-none focus:ring-4 focus:ring-[var(--orange-accent)]/10 focus:border-[var(--orange-accent)] transition-all shadow-sm"
                                  value={visibility}
                                  onChange={(e) => setVisibility(e.target.value)}
                               >
                                  <option value="public">Global Experience</option>
                                  <option value="private">Personal Archive</option>
                               </select>
                               <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--text-secondary)]">
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m6 9 6 6 6-6"/></svg>
                               </div>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Media Column */}
                  <div className="space-y-10">
                      <div className="space-y-3">
                         <label className="text-xs font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] ml-1">Video File</label>
                         <div 
                           onClick={() => !uploading && videoInputRef.current?.click()}
                           className={`relative cursor-pointer aspect-video rounded-[40px] border-2 border-dashed flex flex-col items-center justify-center transition-all duration-500 group ${videoFile ? 'border-[var(--orange-accent)]/30 bg-[var(--orange-accent)]/[0.02] shadow-inner' : 'border-[var(--border-light)] bg-white/50 hover:bg-white hover:border-[var(--orange-accent)]/50 hover:shadow-2xl hover:shadow-black/[0.02]'}`}
                         >
                            {videoFile ? (
                               <div className="text-center p-8 animate-in fade-in zoom-in duration-500">
                                  <div className="size-16 bg-[var(--orange-accent)] text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-[var(--orange-accent)]/20 group-hover:scale-110 transition-transform">
                                     <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                                  </div>
                                  <p className="text-lg font-black text-[var(--foreground)] truncate max-w-[280px]">{videoFile.name}</p>
                                  <p className="text-sm text-[var(--text-secondary)] font-bold mt-1 opacity-60">Ready to broadcast</p>
                               </div>
                            ) : (
                               <div className="text-center p-8 text-[var(--text-secondary)] opacity-40 group-hover:opacity-100 transition-opacity">
                                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                                  <p className="text-lg font-black">Drop your discovery here</p>
                                  <p className="text-sm font-bold mt-1">High-quality video preferred</p>
                               </div>
                            )}
                            {uploading && (
                               <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-[40px] flex flex-col items-center justify-center p-12 animate-in fade-in duration-300">
                                  <div className="relative size-32 mb-6">
                                     <svg className="size-full -rotate-90">
                                        <circle cx="64" cy="64" r="58" className="fill-none stroke-black/5" strokeWidth="8" />
                                        <circle cx="64" cy="64" r="58" 
                                          className="fill-none stroke-[var(--orange-accent)] transition-all duration-500 ease-out" 
                                          strokeWidth="8" 
                                          strokeDasharray={364.4} 
                                          strokeDashoffset={364.4 - (364.4 * progress) / 100}
                                          strokeLinecap="round"
                                        />
                                     </svg>
                                     <div className="absolute inset-0 flex items-center justify-center text-2xl font-black text-[var(--foreground)]">
                                        {progress}%
                                     </div>
                                  </div>
                                  <p className="text-lg font-black text-[var(--foreground)] tracking-tight">
                                     {status === 'processing' ? 'Curating content...' : 'Synchronizing discovery'}
                                  </p>
                               </div>
                            )}
                         </div>
                         <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={handleVideoSelect} />
                      </div>

                      <div className="space-y-3">
                         <label className="text-xs font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] ml-1">Visual Identity</label>
                         <div 
                           onClick={() => !uploading && thumbnailInputRef.current?.click()}
                           className={`relative cursor-pointer aspect-video rounded-[32px] border-2 border-dashed flex flex-col items-center justify-center transition-all duration-500 overflow-hidden group ${thumbnailFile ? 'border-[var(--border-light)] shadow-2xl' : 'border-[var(--border-light)] bg-white/50 hover:bg-white hover:border-[var(--orange-accent)]/50 hover:shadow-2xl'}`}
                         >
                            {thumbnailPreview ? (
                               <img src={thumbnailPreview} className="size-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                            ) : (
                               <div className="text-center p-8 text-[var(--text-secondary)] opacity-40 group-hover:opacity-100 transition-opacity">
                                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto mb-3"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                                  <p className="text-sm font-black">Feature Image</p>
                               </div>
                            )}
                         </div>
                         <input type="file" ref={thumbnailInputRef} className="hidden" accept="image/*" onChange={handleThumbnailSelect} />
                      </div>

                      {error && (
                        <div className="rounded-3xl bg-red-50 px-6 py-4 text-sm font-bold text-red-600 border border-red-100 animate-in shake duration-500">
                          {error}
                        </div>
                      )}
                  </div>
               </div>
             )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default UploadPage;
