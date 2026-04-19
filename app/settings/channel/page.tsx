"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { authApi } from "../../../lib/auth-api";
import SettingsSidebar from "../../../components/SettingsSidebar";
import Link from "next/link";
import Image from "next/image";

const ChannelSettingsPage = () => {
  const { user, refreshUser } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [imgLoading, setImgLoading] = useState<"avatar" | "cover" | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    description: "",
  });

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || "",
        email: user.email || "",
        description: user.description || "",
      });
    }
  }, [user]);

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await authApi.updateAccountDetails(formData);
      await refreshUser();
      setSuccess("Channel details updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to update channel settings");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, type: "avatar" | "cover") => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setSuccess("");
    setImgLoading(type);

    try {
      const fd = new FormData();
      if (type === "avatar") {
        fd.append("avatar", file);
        await authApi.updateAvatar(fd);
      } else {
        fd.append("coverImage", file);
        await authApi.updateCoverImage(fd);
      }
      
      await refreshUser();
      setSuccess(`${type === "avatar" ? "Avatar" : "Cover image"} updated successfully!`);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || `Failed to update ${type}`);
    } finally {
      setImgLoading(null);
    }
  };

  if (!user) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-bounce text-slate-400 font-semibold">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8 md:px-6">
        <SettingsSidebar />

        <main className="flex-1 min-w-0">
          <header className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Customization</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">Channel Settings</h1>
            <p className="mt-3 text-lg text-slate-600">Personalize your public presence and manage your account identity.</p>
          </header>

          <div className="space-y-8">
            {/* Branding Section */}
            <section className="rounded-[32px] border border-black/5 bg-white shadow-[0_32px_90px_rgba(15,23,42,0.06)] backdrop-blur-xl overflow-hidden">
               <div className="border-b border-slate-50 p-6 md:p-8">
                 <h2 className="text-xl font-bold text-slate-900">Branding</h2>
                 <p className="text-sm text-slate-500 mt-1">Your brand elements appear on your channel and your videos.</p>
               </div>
               
               <div className="p-6 md:p-8 space-y-10">
                  {/* Cover Image */}
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-slate-700 block">Banner Image</label>
                    <div className="relative group aspect-[4/1] w-full rounded-3xl bg-slate-100 overflow-hidden shadow-inner">
                      {user.coverImage ? (
                        <img src={user.coverImage} className="size-full object-cover" alt="Banner" />
                      ) : (
                        <div className="size-full flex items-center justify-center text-slate-400">
                           <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                         <button 
                           onClick={() => coverInputRef.current?.click()}
                           className="bg-white px-6 py-2.5 rounded-full text-sm font-bold text-slate-900 shadow-xl hover:scale-105 transition active:scale-95"
                         >
                           {imgLoading === "cover" ? "Uploading..." : "Update Banner"}
                         </button>
                      </div>
                      <input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, "cover")} />
                    </div>
                  </div>

                  {/* Avatar and Info Grid */}
                  <div className="flex flex-col md:flex-row gap-8 items-start">
                     <div className="relative group">
                        <div className="size-32 rounded-full ring-4 ring-white shadow-2xl overflow-hidden bg-slate-900">
                          {user.avatar ? (
                            <img src={user.avatar} className="size-full object-cover" alt="Avatar" />
                          ) : (
                            <div className="size-full flex items-center justify-center text-white text-4xl font-black">
                                {user.username?.[0].toUpperCase()}
                            </div>
                          )}
                        </div>
                        <button 
                          onClick={() => avatarInputRef.current?.click()}
                          className="absolute bottom-0 right-0 bg-white size-10 rounded-full shadow-xl flex items-center justify-center border border-slate-100 hover:scale-110 transition active:scale-90"
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                        </button>
                        <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, "avatar")} />
                     </div>

                     <div className="flex-1 space-y-1">
                        <h3 className="text-2xl font-bold text-slate-900">{user.fullName}</h3>
                        <p className="font-medium text-slate-500">@{user.username}</p>
                        <div className="pt-4 max-w-md">
                           <p className="text-sm text-slate-400 leading-relaxed italic">
                             {user.description || "No bio yet. Tell your viewers about yourself!"}
                           </p>
                        </div>
                     </div>
                  </div>
               </div>
            </section>

            {/* Basic Info Form */}
            <section className="rounded-[32px] border border-black/5 bg-white shadow-[0_32px_90px_rgba(15,23,42,0.06)] backdrop-blur-xl transition hover:shadow-[0_32px_90px_rgba(15,23,42,0.09)]">
               <div className="border-b border-slate-50 p-6 md:p-8">
                 <h2 className="text-xl font-bold text-slate-900">Basic Information</h2>
                 <p className="text-sm text-slate-500 mt-1">Changes to your name will appear on all your content across YouTube X.</p>
               </div>
               
               <div className="p-6 md:p-8">
                  <form onSubmit={handleInfoSubmit} className="space-y-8 max-w-2xl">
                    <div className="grid gap-8 sm:grid-cols-2">
                       <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 ml-1">Full Name</label>
                          <input
                            type="text"
                            required
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-3.5 text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/5 transition"
                            value={formData.fullName}
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            placeholder="Your full name"
                          />
                       </div>
                       <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 ml-1">Email (Contact)</label>
                          <input
                            type="email"
                            required
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-3.5 text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/5 transition"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="your@email.com"
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center ml-1">
                        <label className="text-sm font-bold text-slate-700">Channel Description</label>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{formData.description.length}/500</span>
                      </div>
                      <textarea
                        rows={5}
                        maxLength={500}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-3.5 text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/5 transition resize-none"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Tell viewers about your channel. Mention your upload schedule, the kind of content you make, or your links."
                      />
                    </div>

                    {error && (
                      <div className="rounded-2xl bg-rose-50 px-5 py-4 text-sm font-bold text-rose-600 border border-rose-100 animate-shake">
                        {error}
                      </div>
                    )}

                    {success && (
                      <div className="rounded-2xl bg-emerald-50 px-5 py-4 text-sm font-bold text-emerald-600 border border-emerald-100 flex items-center gap-2">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                        {success}
                      </div>
                    )}

                    <div className="pt-4">
                      <button
                        type="submit"
                        disabled={loading}
                        className="group relative flex items-center gap-3 overflow-hidden rounded-2xl bg-slate-950 px-10 py-4 text-sm font-bold text-white shadow-[0_20px_40px_rgba(15,23,42,0.2)] transition hover:-translate-y-0.5 hover:shadow-[0_25px_50px_rgba(15,23,42,0.3)] active:translate-y-0 disabled:opacity-50"
                      >
                         <span className="relative z-10">{loading ? "Saving Changes..." : "Save Changes"}</span>
                         {!loading && <svg className="relative z-10 transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>}
                      </button>
                    </div>
                  </form>
               </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ChannelSettingsPage;
