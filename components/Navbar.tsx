"use client";

import React, { useState, FormEvent, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../context/AuthContext";

interface NavbarProps {
  onToggleSidebar?: () => void;
}

const Navbar = ({ onToggleSidebar }: NavbarProps) => {
  const { user: currentUser, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [queryDraft, setQueryDraft] = useState(searchParams.get("query") || "");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = queryDraft.trim();
    if (q) {
      router.push(`/?query=${encodeURIComponent(q)}`);
    } else {
      router.push("/");
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 h-[var(--header-height)] bg-[var(--header-bg)] backdrop-blur-md border-b border-[var(--border-light)] z-50 px-4 flex items-center justify-between">
      {/* Left: Menu & Logo */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSidebar}
          className="p-2 hover:bg-[rgba(0,0,0,0.05)] rounded-full transition"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <Link href="/" className="flex items-center gap-2 group">
          <div className="size-8 rounded-xl bg-[var(--orange-accent)] flex items-center justify-center shadow-lg shadow-[var(--orange-accent)]/20 animate-in fade-in zoom-in duration-500">
             <div className="size-4 rounded-full bg-white/20 blur-[1px]" />
          </div>
          <span className="text-xl font-black tracking-tight text-[var(--foreground)]">Orange{currentUser?.isPremium ? "+" : ""}</span>
        </Link>
      </div>

      {/* Center: Search */}
      <div className="flex-1 max-w-[720px] mx-4 flex items-center gap-4">
        <form onSubmit={handleSearch} className="flex-1 flex max-w-[600px] mx-auto items-center">
          <div className="flex-1 flex items-center bg-[rgba(0,0,0,0.03)] border border-[var(--border-light)] rounded-full px-4 py-1.5 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(255,159,10,0.1)] focus-within:border-[var(--orange-accent)] transition-all">
            <input
              type="text"
              placeholder="Search videos"
              className="flex-1 bg-transparent px-2 text-sm outline-none text-[var(--foreground)] placeholder:text-[var(--text-secondary)] font-medium"
              value={queryDraft}
              onChange={(e) => setQueryDraft(e.target.value)}
            />
            <button type="submit" className="p-1 px-2 text-[var(--text-secondary)] hover:text-[var(--orange-accent)] transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          </div>
        </form>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        <Link 
          href="/studio"
          className="px-4 py-2 hover:bg-[rgba(0,0,0,0.05)] rounded-full transition text-[var(--foreground)] text-sm font-bold tracking-tight"
        >
          Studio
        </Link>

        <Link 
          href="/upload"
          className="p-2.5 hover:bg-[rgba(0,0,0,0.05)] rounded-full transition text-[var(--foreground)]" 
          title="Create"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
            <rect width="18" height="18" x="3" y="3" rx="2" strokeWidth="2" />
          </svg>
        </Link>

        <button className="p-2.5 hover:bg-[rgba(0,0,0,0.05)] rounded-full transition relative text-[var(--foreground)]" title="Notifications">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            <span className="absolute top-2.5 right-2.5 size-2 bg-[var(--orange-accent)] rounded-full border-2 border-white" />
        </button>

        <div className="relative ml-2" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="size-8 rounded-full overflow-hidden border border-[var(--border-light)] flex items-center justify-center bg-white shadow-sm ring-2 ring-transparent hover:ring-[var(--orange-accent)] transition-all"
          >
            {currentUser?.avatar ? (
              <img src={currentUser.avatar} alt="Profile" className="size-full object-cover" />
            ) : (
              <span className="text-xs font-bold text-[var(--text-secondary)]">{currentUser?.username?.[0]?.toUpperCase() || "U"}</span>
            )}
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-xl border border-[var(--border-light)] shadow-2xl p-2 z-[60] rounded-2xl animate-in fade-in slide-in-from-top-2 duration-200">
              <Link href={`/c/${currentUser?.username}`} className="flex items-center gap-3 w-full px-4 py-3 hover:bg-[rgba(0,0,0,0.03)] rounded-xl text-sm font-medium text-[var(--foreground)] transition">
                Your channel
              </Link>
              <div className="h-px bg-[var(--border-light)] my-1 mx-2" />
              <button onClick={logout} className="flex items-center gap-3 w-full px-4 py-3 hover:bg-red-50 text-red-600 rounded-xl text-sm font-medium transition">
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
      
    </nav>
  );
};

export default Navbar;
