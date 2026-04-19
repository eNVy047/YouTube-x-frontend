"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import MobileBottomBar from "./MobileBottomBar";
import { useState } from "react";

export default function LayoutBody({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const isWatchPage = pathname.startsWith("/watch");
  const isAuthPage = pathname.startsWith("/auth") || pathname.startsWith("/forgot-password") || pathname.startsWith("/reset-password");

  // Keep sidebar closed match logic if on watch page, or if toggled off
  const shouldShowSidebar = !isWatchPage && !isAuthPage && isSidebarOpen;

  return (
    <>
      {!isAuthPage && <Navbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />}
      <div className="flex flex-1 relative min-h-screen bg-[var(--background)]">
        {shouldShowSidebar && <Sidebar hideOnMobile />}
        <main className={`flex-1 min-w-0 transition-all duration-300 ${isAuthPage ? "pt-0" : "pt-[var(--header-height)]"} ${shouldShowSidebar ? "lg:pl-[var(--sidebar-width)]" : "pl-0"}`}>
          <div className="size-full">
            {children}
          </div>
        </main>
      </div>
      {!isAuthPage && <MobileBottomBar />}
    </>
  );
}
