"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { 
  ClipboardCheck, 
  Calendar, 
  Users,
  TrendingUp
} from "lucide-react";
import { motion } from "framer-motion";

type BadgeVariant = "success" | "warning" | "error" | "info" | "neutral" | "terjadwal" | "terlaksana" | "diproses" | "dibatalkan";

const STAGGER_CHILDREN = {
  animate: {
    transition: {
      staggerChildren: 0.05
    }
  }
};

const FADE_IN_UP = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: "easeOut" }
};

export default function DashboardPage() {
  return (
    <motion.div 
      initial="initial"
      animate="animate"
      variants={STAGGER_CHILDREN}
      className="space-y-10 pb-12"
    >
      {/* Header section matching image */}
      <motion.div variants={FADE_IN_UP} className="space-y-2">
        <h1 className="text-4xl font-extrabold text-[#1a1c1e] tracking-tight">Selamat datang kembali, Alex</h1>
        <p className="text-zinc-500 font-medium text-lg">Ringkasan indikator kinerja utama dan aktivitas administrasi sistem BAZNAS.</p>
      </motion.div>
      {/* Stats Cards Grid - 3 Columns as seen in image */}
      <motion.div variants={FADE_IN_UP} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: TOTAL PENGAJUAN SOP */}
        <Card className="p-8 border border-zinc-100 rounded-[24px] shadow-sm flex flex-col items-start space-y-8 h-full">
          <div className="w-full flex justify-between items-start">
            <div className="bg-baznas-green-20 p-3 rounded-2xl">
              <ClipboardCheck className="h-7 w-7 text-baznas-green" />
            </div>
            <div className="flex gap-1.5 items-center px-4 py-1.5 bg-baznas-green-20 text-baznas-green text-xs font-black rounded-full">
              <TrendingUp className="h-3.5 w-3.5" />
              +12%
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-[11px] font-black text-zinc-400 uppercase tracking-[0.15em]">Total Pengajuan SOP</p>
            <h4 className="text-5xl font-extrabold text-zinc-900 tracking-tighter">1,284</h4>
          </div>
        </Card>

        {/* Card 2: JADWAL MEETING */}
        <Card className="p-8 border border-zinc-100 rounded-[24px] shadow-sm bg-white flex flex-col items-start space-y-8 h-full">
          <div className="w-full flex justify-between items-start">
            <div className="bg-baznas-yellow-20 p-3 rounded-2xl">
              <Calendar className="h-7 w-7 text-baznas-yellow" />
            </div>
            <div className="flex gap-1.5 items-center px-4 py-1.5 bg-zinc-100 text-zinc-500 text-xs font-black rounded-full">
              Hari Ini
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-[11px] font-black text-zinc-400 uppercase tracking-[0.15em]">Jadwal Meeting</p>
            <h4 className="text-5xl font-extrabold text-zinc-900 tracking-tighter">12</h4>
          </div>
        </Card>

        {/* Card 3: PENGGUNA AKTIF */}
        <Card className="p-8 border border-zinc-100 rounded-[24px] shadow-sm bg-white flex flex-col items-start space-y-8 h-full">
          <div className="w-full flex justify-between items-start">
            <div className="bg-baznas-green-20 p-3 rounded-2xl">
              <Users className="h-7 w-7 text-baznas-green-20" />
            </div>
            <div className="flex gap-1.5 items-center px-4 py-1.5 bg-baznas-green-20 text-baznas-green text-xs font-black rounded-full">
               <TrendingUp className="h-3.5 w-3.5" />
               45 Baru
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-[11px] font-black text-zinc-400 uppercase tracking-[0.15em]">Pengguna Aktif</p>
            <h4 className="text-5xl font-extrabold text-zinc-900 tracking-tighter">450</h4>
          </div>
        </Card>
      </motion.div>

      {/* Main Table Section: Aktivitas Administrasi Terbaru */}
      <div className="bg-white border border-zinc-100 rounded-[24px] overflow-hidden shadow-sm">
        <div className="p-8 border-b border-zinc-100">
          <h3 className="text-2xl font-extrabold text-zinc-800">Aktivitas Administrasi Terbaru</h3>
          <p className="text-zinc-400 font-medium text-sm mt-1">Data log aktivitas sistem 24 jam terakhir</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-baznas-green-20 border-b border-zinc-100">
              <tr className="text-[10px] uppercase font-black text-baznas-green tracking-widest text-center">
                <th className="px-10 py-6">Activity Name</th>
                <th className="px-10 py-6">User</th>
                <th className="px-10 py-6">Date</th>
                <th className="px-10 py-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {[
                { 
                  title: "Request Akses User Baru", 
                  category: "System / Management User", 
                  user: "Sarah Jenkins", 
                  initials: "SJ",
                  date: "24 Okt 2023, 14:30", 
                  status: "terjadwal" as BadgeVariant, 
                },
                { 
                  title: "Evaluasi SOP Triwulan", 
                  category: "Internal Audit / SOP", 
                  user: "Ahmad Dahlan", 
                  initials: "AD",
                  date: "24 Okt 2023, 15:45", 
                  status: "terlaksana" as BadgeVariant, 
                },
                { 
                  title: "Update Keamanan Database", 
                  category: "IT Support / Database", 
                  user: "Budi Santoso", 
                  initials: "BS",
                  date: "24 Okt 2023, 16:20", 
                  status: "diproses" as BadgeVariant, 
                },
              ].map((row, i) => (
                <tr key={i} className="hover:bg-zinc-50/50 transition-colors">
                  <td className="px-10 py-7">
                    <div className="flex flex-col">
                      <span className="text-sm font-extrabold text-zinc-800 tracking-tight leading-tight">{row.title}</span>
                      <span className="text-[11px] text-zinc-400 font-bold mt-1.5 uppercase tracking-wider">{row.category}</span>
                    </div>
                  </td>
                  <td className="px-10 py-7">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-zinc-100 flex items-center justify-center text-[11px] font-black text-zinc-500 border border-zinc-200">
                        {row.initials}
                      </div>
                      <span className="text-sm font-extrabold text-zinc-700">{row.user}</span>
                    </div>
                  </td>
                  <td className="px-10 py-7">
                    <span className="text-sm text-zinc-500 font-bold">{row.date}</span>
                  </td>
                  <td className="px-10 py-7 text-center">
                    <Badge variant={row.status}>{row.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
