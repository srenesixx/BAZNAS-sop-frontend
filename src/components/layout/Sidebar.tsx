"use client";

import React from "react";
import { LayoutDashboard, FileText, Calendar, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  const isStaff = pathname.includes('/staff');
  const rolePath = isStaff ? 'staff' : 'amil';
  const roleName = isStaff ? 'STAFF' : 'Admin Amil';

  const NAV_ITEMS = [
    { icon: LayoutDashboard, label: "Dashboard", href: `/dashboard/${rolePath}` },
    { icon: FileText, label: "Permohonan", href: `/permohonan/${rolePath}` },
    { icon: Calendar, label: "Meeting", href: `/meeting/${rolePath}` },
  ];

  const sidebarVariants = {
    open: {
      x: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 30 } as const,
    },
    closed: {
      x: -100,
      opacity: 0,
      transition: { type: "spring", stiffness: 300, damping: 30 } as const,
    },
  };

  const overlayVariants = {
    open: { opacity: 1 },
    closed: { opacity: 0 },
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-zinc-100 w-72 shadow-xl md:shadow-none">
      {/* User Profile Card */}
      <div className="p-6 border-b border-zinc-100">
        <div className="bg-zinc-50 p-4 rounded-2xl flex items-center gap-4 mb-4">
          <div className="h-10 w-10 rounded-full bg-baznas-green/10 flex items-center justify-center text-baznas-green font-black border border-baznas-green/20">AJ</div>
          <div className="flex flex-col">
            <span className="text-sm font-black text-zinc-800 tracking-tight">Alex Johnson</span>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{roleName}</span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl font-bold transition-all relative group ${
                isActive ? "bg-baznas-green text-white shadow-lg shadow-baznas-green/20" : "text-zinc-500 hover:bg-zinc-50 hover:text-baznas-green"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-sm">{item.label}</span>
              {isActive && <motion.div layoutId="active-pill" className="absolute left-0 w-1 h-6 bg-white rounded-r-full" />}
            </Link>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="p-6 border-t border-zinc-100">
        <Link href="/login" className="w-full flex items-center justify-center gap-3 py-4 text-red-500 bg-red-50 hover:bg-red-100 rounded-2xl font-black text-sm transition-all">
          <LogOut className="h-4 w-4" />
          Keluar
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>{isOpen && <motion.div initial="closed" animate="open" exit="closed" variants={overlayVariants} onClick={onClose} className="fixed inset-0 bg-black/20 backdrop-blur-sm z-99 md:hidden" />}</AnimatePresence>

      {/* Sidebar Desktop */}
      <div className="hidden md:block fixed left-0 top-0 h-screen z-50">{SidebarContent}</div>

      {/* Sidebar Mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial="closed" animate="open" exit="closed" variants={sidebarVariants} className="fixed left-0 top-0 h-screen z-100 md:hidden">
            {SidebarContent}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
