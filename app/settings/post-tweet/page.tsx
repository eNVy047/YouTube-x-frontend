"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createTweet } from "../../../lib/youtube-api";
import { useAuth } from "../../../context/AuthContext";
import SettingsSidebar from "../../../components/SettingsSidebar";

const PostTweetPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!content.trim()) {
      return setError("Your post cannot be empty.");
    }

    setIsPosting(true);
    try {
      await createTweet(content);
      setSuccess("Your community update has been posted to the global feed.");
      setContent("");
      setTimeout(() => {
        router.push("/");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Failed to post update. Please try again.");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="mx-auto flex max-w-400 gap-6 px-4 py-8 md:px-6">
        <SettingsSidebar />

        <main className="flex-1 min-w-0">
          <section className="mb-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Community Post</h2>
            <p className="mt-2 text-slate-500">Draft a new update to share with your audience and the global community feed.</p>
          </section>

          <div className="rounded-[32px] border border-black/5 bg-white p-8 shadow-[0_24px_80px_rgba(15,23,42,0.06)]">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {error && (
                <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-4 flex gap-3 text-sm text-rose-500 animate-in fade-in slide-in-from-top-2">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  <p>{error}</p>
                </div>
              )}

              {success && (
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 flex gap-3 text-sm text-emerald-600 animate-in fade-in slide-in-from-top-2">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-0.5 shrink-0"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <p>{success}</p>
                </div>
              )}

              <div className="flex gap-4">
                 <div className="size-12 rounded-full border border-slate-100 overflow-hidden shrink-0">
                    {user?.avatar ? (
                       <img src={user.avatar} className="size-full object-cover" />
                    ) : (
                       <div className="size-full flex items-center justify-center text-slate-400 font-bold bg-slate-50">
                          U
                       </div>
                    )}
                 </div>
                 <div className="flex-1 space-y-4">
                    <textarea
                      placeholder="What's happening?"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      className="w-full text-base p-4 rounded-[20px] bg-slate-50 border-none outline-none focus:ring-2 focus:ring-slate-900/10 transition resize-none placeholder:text-slate-400 min-h-[160px]"
                    />
                 </div>
              </div>

              <div className="flex justify-end border-t border-slate-50 pt-6">
                <button
                  type="submit"
                  disabled={isPosting || !content.trim()}
                  className="rounded-full bg-slate-950 px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-slate-900/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
                >
                  {isPosting ? "Posting..." : "Post to Feed"}
                </button>
              </div>

            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default PostTweetPage;
