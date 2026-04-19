"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { authApi } from "../../../lib/auth-api";
import SettingsSidebar from "../../../components/SettingsSidebar";
import "../../../components/auth.css"; // Reuse for glassmorphism utilities

const ProfileEditPage = () => {
  const { user, refreshUser } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [imgLoading, setImgLoading] = useState<"avatar" | "cover" | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
  });

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || "",
        email: user.email || "",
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
      setSuccess("Account details updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to update profile");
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
      <div className="flex items-center justify-center min-h-screen bg-[var(--background)]">
        <div className="animate-pulse text-[var(--text-secondary)] font-black text-lg">Synchronizing identity...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="mx-auto flex max-w-400 gap-6 px-4 py-8 md:px-6">
        <SettingsSidebar />

        <main className="flex-1 min-w-0">
          <section className="mb-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Personal Info</h2>
            <p className="mt-2 text-slate-500">Manage your public channel identity and account contact details.</p>
          </section>

          <div className="rounded-4xl border border-black/5 bg-white/75 shadow-[0_32px_90px_rgba(15,23,42,0.1)] backdrop-blur-xl overflow-hidden">
            {/* Cover Image Header */}
            <div className="relative group h-48 bg-slate-100">
              {user.coverImage ? (
                <img src={user.coverImage} className="size-full object-cover" alt="Cover" />
              ) : (
                <div className="size-full flex items-center justify-center text-slate-300 font-medium">
                   Add a cover image to personalize your channel
                </div>
              )}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={() => coverInputRef.current?.click()}
                  className="bg-white/90 backdrop-blur-md px-5 py-2.5 rounded-full text-sm font-bold text-slate-900 shadow-2xl hover:scale-105 transition active:scale-95"
                >
                  {imgLoading === "cover" ? "Uploading..." : "Change Cover Image"}
                </button>
              </div>
              <input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, "cover")} />
            </div>

            <div className="p-6 md:p-10">
              {/* Avatar Portal */}
              <div className="flex items-center gap-6 mb-10 -mt-20 relative z-10">
                <div className="relative group">
                  <div className="size-28 rounded-full bg-slate-900 overflow-hidden border-4 border-white shadow-2xl">
                    {user.avatar ? (
                      <img src={user.avatar} className="size-full object-cover" alt="Avatar" />
                    ) : (
                      <div className="size-full flex items-center justify-center text-white text-3xl font-black">
                        {user.username?.[0].toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                  </div>
                  <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, "avatar")} />
                </div>
                
                <div className="mt-8">
                   <h3 className="text-2xl font-bold text-slate-900">{user.fullName}</h3>
                   <p className="font-medium text-slate-500">@{user.username}</p>
                </div>
              </div>

              <form onSubmit={handleInfoSubmit} className="max-w-xl space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Display Name</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-2xl border border-black/5 bg-slate-50/50 px-4 py-3.5 text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/5 transition"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Email Contact</label>
                  <input
                    type="email"
                    required
                    className="w-full rounded-2xl border border-black/5 bg-slate-50/50 px-4 py-3.5 text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/5 transition"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  <p className="text-xs text-slate-400">Your email is private and only used for security notifications.</p>
                </div>

                {error && (
                  <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600 border border-rose-100">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-600 border border-emerald-100">
                    {success}
                  </div>
                )}

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-2xl bg-slate-950 px-8 py-4 text-sm font-bold text-white shadow-[0_20px_40px_rgba(15,23,42,0.2)] transition hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
                  >
                    {loading ? "Updating Account..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProfileEditPage;
