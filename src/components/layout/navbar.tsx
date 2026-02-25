"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { ChevronRight, Menu } from "lucide-react";
import { motion } from "framer-motion";

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const pathname = usePathname();

  // Generate breadcrumbs from pathname
  const segments = pathname.split("/").filter(Boolean);
  const formattedSegments = segments.map((segment) => {
    const formatted = segment
      .replace(/-/g, " ")
      .replace(/(\d+)/g, " $1"); // kasih spasi sebelum angka

    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  });

  return (
    <header className="sticky top-0 z-40 flex h-20 w-full items-center justify-between border-b border-zinc-100 bg-white/80 px-8 backdrop-blur-md">
      {/* Left side: Mobile Menu Button & Breadcrumbs */}
      <div className="flex items-center gap-6">
        <button onClick={onMenuClick} className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-50 text-zinc-600 hover:bg-zinc-100 md:hidden transition-colors">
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
                  className={
                    isLast
                      ? "text-baznas-green font-bold"
                      : "text-zinc-600"
                  }
                >
                  {segment}
                </motion.span>
              </React.Fragment>
            );
          })} 
        </nav>
      </div>

      {/* Right side: BAZNAS Logo */}
      <div className="flex items-center gap-4">
        <div className="relative h-16 w-48">
          <Image src="/images/Logo BAZNAS RI-Hijau-01.png" alt="BAZNAS" fill className="object-contain" priority />
        </div>
      </div>
    </header>
  );
}
