"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../context/AuthContext";

const SettingsSidebar = () => {
  const pathname = usePathname();
  const { user } = useAuth();

  const menuItems = [
    {
      label: "Channel",
      href: "/settings/channel",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
      ),
    },
    {
      label: "Security",
      href: "/settings/change-password",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      ),
    },
    {
      label: "Community Post",
      href: "/settings/post-tweet",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      ),
    },
  ];

  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      <div className="sticky top-24 rounded-[28px] border border-black/5 bg-white/75 p-4 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl">
        <h3 className="px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Settings</h3>
        <div className="mt-2 space-y-1">
          {menuItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition ${
                  active 
                    ? "bg-slate-950 text-white shadow-[0_15px_40px_rgba(15,23,42,0.15)]" 
                    : "text-slate-600 hover:bg-black/5 hover:text-slate-950"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </div>
        
        <div className="mt-6 border-t border-black/5 pt-6">
            <Link
                href="/"
                className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-slate-600 hover:bg-black/5 hover:text-slate-950 transition"
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                Back to Feed
            </Link>
        </div>
      </div>
    </aside>
  );
};

export default SettingsSidebar;
