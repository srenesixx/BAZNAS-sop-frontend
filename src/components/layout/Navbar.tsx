"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, Bell } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useNotifications } from "@/hooks/useNotifications";

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const pathname = usePathname();
  const { unreadCount } = useNotifications();

  // Breadcrumbs Logic
  const segments = pathname.split("/").filter(Boolean);
  const formattedSegments = segments.map((segment) => {
    const formatted = segment
      .replace(/-/g, " ")
      .replace(/(\d+)/g, " $1");
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  });

  return (
    <header className="sticky top-0 z-40 flex h-20 w-full items-center justify-between border-b border-zinc-100 bg-white/80 px-8 backdrop-blur-md">
      <div className="flex items-center gap-6">
        <button 
          onClick={onMenuClick} 
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-50 text-zinc-600 hover:bg-zinc-100 md:hidden transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav className="hidden md:flex items-center text-sm font-medium tracking-wide">
          <span className="text-zinc-400">Pages</span>
          {formattedSegments.map((segment, index) => {
            const isLast = index === formattedSegments.length - 1;
            return (
              <React.Fragment key={index}>
                <span className="mx-2 text-zinc-300">/</span>
                <motion.span
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={isLast ? "text-baznas-green font-bold" : "text-zinc-600"}
                >
                  {segment}
                </motion.span>
              </React.Fragment>
            );
          })} 
        </nav>
      </div>

      <div className="flex items-center gap-8">
        <Link href="/notifikasi" className="relative group">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-50 text-zinc-500 group-hover:bg-baznas-green/10 group-hover:text-baznas-green transition-all duration-300 shadow-sm border border-zinc-100/50">
            <Bell className="h-5 w-5" />
          </div>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-lg bg-red-500 text-[10px] text-white font-black shadow-lg shadow-red-200"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </motion.span>
          )}
        </Link>

        <div className="relative h-16 w-32">
          <Image src="/images/Logo-BAZNAS-RI-Hijau-01.png" alt="BAZNAS" fill className="object-contain" priority />
        </div>
      </div>
    </header>
  );
}
