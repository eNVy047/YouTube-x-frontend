import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Orange",
  description: "A minimalist, premium video experience. Discover, watch, and share in high-fidelity.",
};

import { AuthProvider } from "../context/AuthContext";
import LayoutBody from "../components/LayoutBody";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--background)] flex flex-col relative overflow-x-hidden">
        <AuthProvider>
          <LayoutBody>
            {children}
          </LayoutBody>
        </AuthProvider>
      </body>
    </html>
  );
}
