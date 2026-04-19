"use client";

import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { togglePremiumStatus } from "../../lib/youtube-api";
import { useRouter } from "next/navigation";

export default function OrangePlusPage() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleGetOrangePlus = async () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    setLoading(true);
    try {
      await togglePremiumStatus();
      await refreshUser();
      if (!user.isPremium) {
         router.push("/");
      }
    } catch (err) {
      console.error("Failed to toggle subscription:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] selection:bg-[var(--orange-accent)]Selection">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-[1200px] mx-auto text-center">
          <div className="flex flex-col items-center gap-6 mb-12">
            <div className="size-20 rounded-[28px] bg-[var(--orange-accent)] flex items-center justify-center shadow-2xl shadow-[var(--orange-accent)]/20 animate-in zoom-in duration-700">
               <div className="size-8 rounded-full bg-white/20 blur-[2px]" />
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tight text-[var(--foreground)]">Orange+</h1>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-8 leading-[1.1] text-[var(--foreground)] max-w-3xl mx-auto">Everything you love, amplified.</h2>
          <p className="text-xl md:text-2xl mb-12 text-[var(--text-secondary)] font-medium max-w-2xl mx-auto">Ad-free, offline, and always with you. Experience Orange like never before.</p>
          
          <div className="flex flex-col items-center gap-6">
            <button 
              onClick={handleGetOrangePlus}
              disabled={loading}
              className="px-12 py-5 bg-[var(--foreground)] text-white rounded-full text-xl font-bold hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-black/10 disabled:opacity-50 min-w-[280px]"
            >
              {user?.isPremium ? "Manage My Membership" : loading ? "Starting Trial..." : "Try Orange+ Free"}
            </button>
            <p className="text-sm font-semibold text-[var(--text-secondary)]">₹129.00/month after trial • Cancel anytime</p>
          </div>
        </div>
      </section>

      {/* Features - Apple Style Side-by-Side */}
      <section className="py-20 px-6">
         <div className="max-w-[1200px] mx-auto grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-[40px] p-12 flex flex-col justify-between aspect-square md:aspect-auto h-auto md:h-[600px] border border-[var(--border-light)] overflow-hidden relative group">
               <div className="relative z-10">
                  <h3 className="text-4xl font-bold mb-4">Ad-free streaming.</h3>
                  <p className="text-xl text-[var(--text-secondary)] font-medium">Watch your favorite creators without a single interruption. Pure content, pure Orange.</p>
               </div>
               <div className="absolute -bottom-20 -right-20 size-80 bg-[var(--orange-accent)]/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
               <div className="mt-auto relative z-10 flex justify-center">
                  <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-[var(--orange-accent)] opacity-20"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/></svg>
               </div>
            </div>

            <div className="bg-white rounded-[40px] p-12 flex flex-col justify-between aspect-square md:aspect-auto h-auto md:h-[600px] border border-[var(--border-light)] overflow-hidden relative group">
               <div className="relative z-10">
                  <h3 className="text-4xl font-bold mb-4">Offline viewing.</h3>
                  <p className="text-xl text-[var(--text-secondary)] font-medium">Take Orange on the go. Download any video and watch even without an internet connection.</p>
               </div>
               <div className="absolute -top-20 -left-20 size-80 bg-blue-500/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
               <div className="mt-auto relative z-10 flex justify-center">
                  <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-blue-400 opacity-20"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
               </div>
            </div>
         </div>
      </section>

      {/* Background Play - Giant Banner */}
      <section className="py-20 px-6">
         <div className="max-w-[1200px] mx-auto bg-white rounded-[40px] p-12 md:p-20 border border-[var(--border-light)] flex flex-col md:flex-row items-center gap-12 overflow-hidden relative">
            <div className="flex-1 space-y-6 relative z-10 text-center md:text-left">
               <span className="text-[var(--orange-accent)] font-black uppercase tracking-widest text-sm">Now Standard</span>
               <h3 className="text-5xl md:text-7xl font-black tracking-tighter leading-none">Background Play.</h3>
               <p className="text-xl text-[var(--text-secondary)] font-medium max-w-md">Keep the video playing even when you switch to another app or lock your screen.</p>
            </div>
            <div className="flex-1 relative size-full min-h-[300px] flex items-center justify-center">
               <div className="size-64 rounded-[60px] bg-[var(--background)] shadow-inner flex items-center justify-center animate-pulse">
                  <div className="size-20 rounded-3xl bg-[var(--orange-accent)] shadow-xl shadow-[var(--orange-accent)]/20" />
               </div>
            </div>
         </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 px-6 text-center">
         <h2 className="text-5xl font-black mb-8 px-4">Start your trial today.</h2>
         <button 
           onClick={handleGetOrangePlus}
           className="px-12 py-5 bg-[var(--foreground)] text-white rounded-full text-xl font-bold hover:scale-105 active:scale-95 transition-all shadow-2xl"
         >
           Get Orange+
         </button>
      </section>
    </div>
  );
}
