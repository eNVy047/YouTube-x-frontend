"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { fetchSubscribedChannels, getUrlFromValue } from "../lib/youtube-api";

const primaryItems = [
  { label: "Home", href: "/", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> },
  { label: "Shorts", href: "/shorts", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M2 12h20"/><path d="m4.93 4.93 14.14 14.14M4.93 19.07 19.07 4.93"/></svg> },
  { label: "Subscriptions", href: "/subscriptions", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="15" x="2" y="7" rx="2"/><path d="M17 2H7l-2 5h14l-2-5Z"/></svg> },
];

const secondaryItems = [
  { label: "Library", href: "/library", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-0.5-5Z"/><polyline points="10 2 10 10 13 7 16 10 16 2"/></svg> },
  { label: "History", href: "/history", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
  { label: "Your videos", href: "/studio/content", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m16 13 5 3V8l-5 3"/><rect width="12" height="12" x="2" y="6" rx="2"/></svg> },
  { label: "Watch later", href: "/playlist/watch-later", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 15 15"/></svg> },
];

const moreItems = [
  { label: "Orange+", href: "/premium", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg> },
  { label: "Settings", href: "/settings/channel", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
];

interface SidebarProps {
  hideOnMobile?: boolean;
}

export default function Sidebar({ hideOnMobile }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<any[]>([]);

  useEffect(() => {
    if (user?._id) {
      fetchSubscribedChannels(user._id)
        .then(res => setSubscriptions(res))
        .catch(err => console.error("Sidebar Subscriptions Error:", err));
    }
  }, [user?._id]);

  return (
    <aside className={`${hideOnMobile ? "hidden lg:block" : "block"} fixed top-[var(--header-height)] left-0 w-[var(--sidebar-width)] h-[calc(100vh-var(--header-height))] bg-white border-r border-[var(--border-light)] z-40 transition-all overflow-y-auto no-scrollbar`}>
      <div className="py-6 px-3">
        <div className="space-y-1 mb-6">
          {primaryItems.map((item) => (
            <SidebarLink key={item.label} {...item} active={pathname === item.href} />
          ))}
        </div>

        <div className="h-px bg-[var(--border-light)] mb-6 mx-3" />

        <div className="space-y-1 mb-6">
          <h3 className="px-3 mb-2 text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">Library</h3>
          {secondaryItems.map((item) => (
            <SidebarLink key={item.label} {...item} active={pathname === item.href} />
          ))}
        </div>

        <div className="h-px bg-[var(--border-light)] mb-6 mx-3" />

        <div className="mb-6">
           <h3 className="px-3 mb-2 text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">Following</h3>
           <div className="space-y-1">
              {user ? (
                <>
                  {subscriptions.slice(0, 8).map((sub) => {
                    const channel = sub.subscribedChannel;
                    return (
                      <Link 
                        key={channel._id} 
                        href={`/c/${channel.username}`}
                        className="flex items-center gap-3 px-3 py-2 hover:bg-[rgba(0,0,0,0.03)] rounded-xl transition-all group"
                      >
                        <div className="size-6 rounded-full overflow-hidden shrink-0 bg-[var(--background)] flex items-center justify-center font-bold text-[10px] text-[var(--text-secondary)] border border-[var(--border-light)]">
                          {getUrlFromValue(channel.avatar) ? (
                            <img src={getUrlFromValue(channel.avatar)!} alt={channel.fullName} className="size-full object-cover" />
                          ) : (
                            <span>{channel.fullName?.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <span className="text-[13px] font-medium text-[var(--foreground)] truncate flex-1">{channel.fullName}</span>
                      </Link>
                    )
                  })}
                </>
              ) : (
                <div className="px-3 py-2">
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">Sign in to see your favorite creators.</p>
                </div>
              )}
           </div>
        </div>

        <div className="h-px bg-[var(--border-light)] mb-6 mx-3" />

        <div className="mb-10">
           <h3 className="px-3 mb-2 text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">More</h3>
           <div className="space-y-1">
             {moreItems.map((item) => (
               <SidebarLink key={item.label} {...item} active={pathname === item.href} />
             ))}
           </div>
        </div>
      </div>
    </aside>
  );
}

function SidebarLink({
  label,
  href,
  icon,
  active,
}: {
  label: string;
  href: string;
  icon: React.ReactNode;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
        active
          ? "bg-[rgba(255,159,10,0.1)] text-[var(--orange-accent)]"
          : "hover:bg-[rgba(0,0,0,0.03)] text-[var(--foreground)]"
      }`}
    >
      <div className={`shrink-0 transition-colors ${active ? "text-[var(--orange-accent)]" : "text-[var(--text-secondary)] group-hover:text-[var(--foreground)]"}`}>
        {icon}
      </div>
      <span className={`text-[13px] font-semibold tracking-tight truncate ${active ? "text-[var(--orange-accent)]" : "text-[var(--foreground)]"}`}>
        {label}
      </span>
    </Link>
  );
}
