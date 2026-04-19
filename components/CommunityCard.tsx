"use client";

import React from "react";
import Image from "next/image";
import { getUrlFromValue } from "../lib/youtube-api";

interface CommunityCardProps {
  tweet: {
    _id: string;
    content: string;
    createdAt: string;
    likesCount: number;
    isLiked: boolean;
    ownerDetails: {
      username: string;
      fullName: string;
      avatar?: string | { url: string };
    };
  };
  onLike?: (id: string) => void;
}

export default function CommunityCard({ tweet, onLike }: CommunityCardProps) {
  const avatarUrl = getUrlFromValue(tweet.ownerDetails?.avatar);
  const timeAgo = new Date(tweet.createdAt).toLocaleDateString(undefined, { 
    month: "short", 
    day: "numeric" 
  });

  return (
    <div className="bg-white border border-[var(--border-light)] rounded-[40px] p-10 hover:shadow-2xl transition-all duration-700 group hover:scale-[1.01]">
      {/* Header */}
      <div className="flex items-center gap-6 mb-8">
        <div className="relative size-14 rounded-2xl overflow-hidden bg-white border border-[var(--border-light)] shadow-sm">
          {avatarUrl ? (
            <Image 
              src={avatarUrl} 
              alt={tweet.ownerDetails?.fullName || "Avatar"} 
              fill 
              className="object-cover"
            />
          ) : (
            <div className="size-full flex items-center justify-center font-black text-lg text-[var(--text-secondary)] uppercase">
              {tweet.ownerDetails?.username?.[0]}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <h4 className="text-lg font-black text-[var(--foreground)] truncate leading-none">
              {tweet.ownerDetails?.fullName}
            </h4>
            <span className="shrink-0 size-1 rounded-full bg-[var(--border-light)]" />
            <span className="text-[11px] font-black uppercase tracking-widest text-[var(--text-secondary)] opacity-60">
              {timeAgo}
            </span>
          </div>
          <p className="text-[13px] font-bold text-[var(--text-secondary)] mt-1.5 transition group-hover:text-[var(--orange-accent)]">@{tweet.ownerDetails?.username}</p>
        </div>
        <button className="size-10 rounded-xl hover:bg-[var(--background)] flex items-center justify-center text-[var(--text-secondary)] transition-all">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
        </button>
      </div>

      {/* Content */}
      <div className="pl-20">
        <p className="text-[17px] text-[var(--foreground)] leading-relaxed font-semibold whitespace-pre-wrap mb-10">
          {tweet.content}
        </p>

        {/* Interaction Bar */}
        <div className="flex items-center gap-10">
          <button 
            onClick={() => onLike?.(tweet._id)}
            className={`flex items-center gap-3 px-6 py-2.5 rounded-2xl transition-all duration-500 hover:scale-105 ${
              tweet.isLiked 
                ? "bg-[var(--orange-accent)]/10 text-[var(--orange-accent)] shadow-[0_10px_30px_rgba(255,159,10,0.1)]" 
                : "text-[var(--text-secondary)] hover:bg-[var(--background)] hover:text-[var(--foreground)]"
            }`}
          >
            <svg 
              width="22" height="22" viewBox="0 0 24 24" 
              fill={tweet.isLiked ? "currentColor" : "none"} 
              stroke="currentColor" strokeWidth="2.5"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            <span className="text-sm font-black">{tweet.likesCount}</span>
          </button>

          <button className="flex items-center gap-3 px-6 py-2.5 rounded-2xl text-[var(--text-secondary)] hover:bg-[var(--background)] hover:text-[var(--foreground)] transition-all duration-500 hover:scale-105">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span className="text-sm font-black">Comment</span>
          </button>
          
          <button className="ml-auto flex items-center gap-3 px-6 py-2.5 rounded-2xl text-[var(--text-secondary)] hover:bg-[var(--background)] hover:text-[var(--foreground)] transition-all duration-500 hover:scale-105">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>
            <span className="text-sm font-black text-hidden sm:block">Share</span>
          </button>
        </div>
      </div>
    </div>
  );
}
