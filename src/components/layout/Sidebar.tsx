"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { 
  LayoutDashboard, 
  FileText, 
  Calendar, 
  LogOut, 
  Users
} from "lucide-react";
import { motion } from "framer-motion";
import { PERMISSIONS } from "@/lib/rbac";

export default function Sidebar() {
  const pathname = usePathname();

  // In a real app, role would come from auth context
  // For now, we'll try to guess from the URL or default to staff
  const rolePathMatch = pathname.match(/\/(amil|staff|kadiv|direktur)/);
  const rolePath = (rolePathMatch ? rolePathMatch[1] : 'staff') as keyof typeof PERMISSIONS;
  
  const rolePermissions = PERMISSIONS[rolePath] || PERMISSIONS.staff;

  let roleLabel = 'STAFF';
  if (rolePath === 'amil') roleLabel = 'ADMIN AMIL';
  else if (rolePath === 'kadiv') roleLabel = 'KADIV';
  else if (rolePath === 'direktur') roleLabel = 'DIREKTUR';

  const navItems = [
    { 
      icon: LayoutDashboard, 
      label: "Dashboard", 
      href: "/dashboard",
      show: true 
    },
    { 
      icon: FileText, 
      label: "Permohonan", 
      href: "/permohonan",
      show: !!rolePermissions.permohonan 
    },
    { 
      icon: Calendar, 
      label: "Meeting", 
      href: "/meeting",
      show: !!rolePermissions.meeting 
    },
    { 
      icon: Users, 
      label: "Manajemen User", 
      href: "/users",
      show: !!rolePermissions.user 
    },
  ].filter(item => item.show);

  return (
    <div className="flex flex-col h-full bg-white border-r border-zinc-100 w-72 shadow-xl md:shadow-none">
      {/* User Profile Card */}
      <div className="p-6 border-b border-zinc-100">
        <div className="bg-zinc-50 p-4 rounded-2xl flex items-center gap-4 mb-4">
          <div className="h-10 w-10 rounded-full bg-baznas-green/10 flex items-center justify-center text-baznas-green font-black border border-baznas-green/20">AJ</div>
          <div className="flex flex-col">
            <span className="text-sm font-black text-zinc-800 tracking-tight">Alex Johnson</span>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{roleLabel}</span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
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
}
