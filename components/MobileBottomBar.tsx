"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const mobileItems = [
  { label: "Home", href: "/", icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> },
  { label: "Community", href: "/community", icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
  { label: "Create", href: "/upload", icon: <div className="bg-rose-600 rounded-2xl p-2 text-white shadow-lg shadow-rose-600/20"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></div>, isSpecial: true },
  { label: "Inbox", href: "/inbox", icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg> },
  { label: "Library", href: "/library", icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-0.5-5Z"/><polyline points="10 2 10 10 13 7 16 10 16 2"/></svg> },
];

const MobileBottomBar = () => {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-6 inset-x-4 z-50 lg:hidden">
      <div className="mx-auto max-w-lg bg-white/80 backdrop-blur-2xl border border-white/40 rounded-[32px] shadow-[0_32px_80px_rgba(0,0,0,0.15)] flex items-center justify-around py-3 px-4">
        {mobileItems.map((item) => {
          const active = pathname === item.href;
          
          if (item.isSpecial) {
             return (
                <Link key={item.label} href={item.href} className="group relative -mt-10 mb-4 transition-transform active:scale-95">
                   {item.icon}
                </Link>
             )
          }

          return (
            <Link 
              key={item.label} 
              href={item.href} 
              className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${active ? "text-slate-900" : "text-slate-400"}`}
            >
              <div className={`transition-transform duration-300 ${active ? "scale-110" : "hover:text-slate-600"}`}>
                 {item.icon}
              </div>
              <span className={`text-[10px] font-black uppercase tracking-tighter ${active ? "opacity-100" : "opacity-0"}`}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default MobileBottomBar;
