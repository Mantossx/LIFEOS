import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppSidebar } from "@/components/app-sidebar";
import { MobileNav } from "@/components/mobile-nav"; // <--- Import Komponen Baru

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Life OS",
  description: "Personal Productivity System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-white text-zinc-950 flex flex-col md:flex-row min-h-screen`}>
        
        {/* 1. MOBILE HEADER (Sudah include Swipe & Fix Error) */}
        <MobileNav />

        {/* 2. DESKTOP SIDEBAR (Tetap sama) */}
        <div className="hidden md:block w-64 border-r bg-zinc-50/50 min-h-screen sticky top-0 h-screen overflow-hidden">
          <AppSidebar />
        </div>

        {/* 3. KONTEN UTAMA */}
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden overflow-y-auto h-screen">
          {children}
        </main>

      </body>
    </html>
  );
}