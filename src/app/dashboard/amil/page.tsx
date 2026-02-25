"use client";

import { useState } from "react";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { 
  PlusCircle, 
  Calendar, 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  Pencil, 
  Trash2
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const STAGGER_CHILDREN = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const FADE_IN_UP = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

type BadgeVariant = "success" | "warning" | "error" | "info" | "neutral" | "terjadwal" | "terlaksana" | "diproses" | "dibatalkan";

export default function AmilDashboard() {
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <motion.div 
      initial="initial"
      animate="animate"
      variants={STAGGER_CHILDREN}
      className="space-y-8 pb-12"
    >
      {/* Greeting Header */}
      <motion.div variants={FADE_IN_UP} className="space-y-1">
        <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Selamat datang kembali, Alex</h1>
        <p className="text-zinc-500 font-medium">Berikut adalah ringkasan aktivitas sistem dan tugas yang tertunda hari ini.</p>
      </motion.div>

      {/* Action Cards Grid */}
      <motion.div variants={FADE_IN_UP} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/permohonan/amil/step1">
          <Card className="p-0 border-0 shadow-lg shadow-baznas-green/10 overflow-hidden rounded-[28px] group">
            <div className="bg-baznas-green p-6 text-white flex items-center gap-6 cursor-pointer hover:bg-baznas-green-125 transition-colors rounded-[28px]">
              <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform">
                <PlusCircle className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold leading-none">Buat Pengajuan SOP Baru</h3>
                <p className="text-white/80 text-sm font-medium">Mulai proses standarisasi dokumen operasional</p>
              </div>
            </div>
          </Card>
        </Link>

        <Link href="/meeting/amil">
          <Card className="p-0 border-0 shadow-lg shadow-baznas-yellow/10 overflow-hidden rounded-[28px] group">
            <div className="bg-baznas-yellow p-6 text-white flex items-center gap-6 cursor-pointer hover:bg-baznas-yellow-125 transition-colors rounded-[28px]">
              <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform">
                <Calendar className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold leading-none">Jadwal Meeting</h3>
                <p className="text-white/80 text-sm font-medium">Lihat agenda dan atur pertemuan hari ini</p>
              </div>
            </div>
          </Card>
        </Link>
      </motion.div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

        <Card className="flex flex-col gap-8 p-7 border border-zinc-100 rounded-[28px] shadow-sm bg-white">
          <div className="flex justify-between items-start">
            <div className="bg-baznas-green-20 p-2.5 rounded-2xl">
              <FileText className="h-6 w-6 text-baznas-green" />
            </div>
            <div className="flex gap-1.5 items-center px-4 py-1.5 bg-baznas-green-20 text-baznas-green text-xs font-black rounded-full">
              <TrendingUp className="h-3.5 w-3.5" />
              12.5%
            </div>
          </div>

          <div className="space-y-1 mt-auto">
            <p className="text-sm font-medium text-zinc-500">Total Permohonan</p>
            <h4 className="text-3xl font-bold text-zinc-900 tracking-tight">1,284</h4>
          </div>
        </Card>

        <Card className="flex flex-col gap-8 p-7 border border-zinc-100 rounded-[28px] shadow-sm bg-white">
          <div className="flex justify-between items-start">
            <div className="bg-baznas-yellow-20 p-2.5 rounded-2xl">
              <Calendar className="h-6 w-6 text-baznas-yellow" />
            </div>
            <div className="flex gap-1.5 items-center px-3 py-1 bg-red-50 text-red-500 text-[13px] font-bold rounded-full">
              <TrendingDown className="h-3.5 w-3.5" />
              2.1%
            </div>
          </div>

          <div className="space-y-1 mt-auto">
            <p className="text-sm font-medium text-zinc-500">Rapat Mendatang</p>
            <h4 className="text-3xl font-bold text-zinc-900 tracking-tight">12</h4>
          </div>
        </Card>

      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* SOP Table */}
        <motion.div variants={FADE_IN_UP} className="space-y-4">
          <div className="flex justify-between items-end px-1">
            <h3 className="text-xl font-bold text-zinc-800">Pengajuan SOP Terbaru</h3>
            <Button variant="ghost" className="text-baznas-green font-bold text-sm hover:bg-baznas-green-20">
              Lihat Semua
            </Button>
          </div>
          <Card className="p-0 border-zinc-100 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-baznas-green/5 border-b border-zinc-100">
                  <tr className="text-[11px] uppercase font-black text-zinc-500 tracking-[0.15em]">
                    <th className="px-6 py-4 text-center">Judul SOP</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {[
                    { title: "SOP Penyaluran Dana Zakat", date: "24 Okt 2023", status: "terjadwal", statusLabel: "TERJADWAL" },
                    { title: "Prosedur Audit Internal Tahunan", date: "23 Okt 2023", status: "terlaksana", statusLabel: "TERLAKSANA" },
                    { title: "Manajemen Krisis Bencana v2", date: "22 Okt 2023", status: "diproses", statusLabel: "DIPROSES" },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-zinc-50/30 transition-colors group">
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-zinc-700 group-hover:text-baznas-green transition-colors">{row.title}</span>
                          <span className="text-[10px] text-zinc-400 font-medium">Update: {row.date}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={row.status as BadgeVariant}>{row.statusLabel}</Badge>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-end gap-2">
                          <Link href="/permohonan/amil/step1" className="p-2 text-zinc-400 hover:text-baznas-green hover:bg-baznas-green-20 rounded-lg transition-all">
                            <Pencil className="h-4 w-4 cursor-pointer items-center" />
                          </Link>
                          <button
                            className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            onClick={() => setDeleteOpen(true)}
                          >
                            <Trash2 className="h-4 w-4 cursor-pointer items-center" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>

        {/* Meeting Table */}
        <motion.div variants={FADE_IN_UP} className="space-y-4">
          <div className="flex justify-between items-end px-1">
            <h3 className="text-xl font-bold text-zinc-800">Jadwal Meeting</h3>
            <Button variant="ghost" className="text-baznas-green font-bold text-sm hover:bg-baznas-green-20">
              Lihat Semua
            </Button>
          </div>
          <Card className="p-0 border-zinc-100 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-baznas-green/5 border-b border-zinc-100">
                  <tr className="text-[11px] uppercase font-black text-zinc-500 tracking-[0.15em]">
                    <th className="px-6 py-4 text-center">Tanggal</th>
                    <th className="px-6 py-4 text-center">SOP</th>
                    <th className="px-6 py-4 text-center">Subjek</th>
                    <th className="px-6 py-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {[
                    { date: "25 Okt", time: "09:00 WIB", sop: "Zakat SOP", subject: "Final Review", status: "terlaksana", statusLabel: "TERLAKSANA" },
                    { date: "26 Okt", time: "13:30 WIB", sop: "Audit SOP", subject: "Drafting Session", status: "diproses", statusLabel: "DIPROSES" },
                    { date: "27 Okt", time: "10:00 WIB", sop: "Crisis Mgmt", subject: "Briefing Tim", status: "dibatalkan", statusLabel: "DIBATALKAN" },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-zinc-50/30 transition-colors group">
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col items-center min-w-[60px] mx-auto w-fit">
                          <span className="text-xs font-black text-zinc-900 leading-none">{row.date}</span>
                          <span className="text-[8px] font-bold text-zinc-500 mt-1 uppercase whitespace-nowrap">{row.time}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-xs font-bold text-zinc-900 uppercase tracking-wide">{row.sop}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-bold text-zinc-700 group-hover:text-baznas-green transition-colors">{row.subject}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={row.status as BadgeVariant}>{row.statusLabel}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteOpen}
        title="Hapus Pengajuan"
        message="Apakah anda yakin akan menghapus SOP ini?"
        subMessage="Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya"
        cancelLabel="Batal"
        onConfirm={() => setDeleteOpen(false)}
        onCancel={() => setDeleteOpen(false)}
      />
    </motion.div>
  );
}
