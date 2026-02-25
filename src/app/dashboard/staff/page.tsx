"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Pencil, Trash2, FileText, Calendar } from "lucide-react";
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

export default function StaffDashboardPage() {
  const [deleteSopOpen, setDeleteSopOpen] = useState(false);
  const [deleteMeetingOpen, setDeleteMeetingOpen] = useState(false);

  return (
    <motion.div 
      initial="initial"
      animate="animate"
      variants={STAGGER_CHILDREN}
      className="space-y-8 pb-12"
    >
      {/* Greeting Header */}
      <motion.div variants={FADE_IN_UP} className="space-y-1">
        <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Selamat datang, Alex</h1>
        <p className="text-zinc-500 font-medium">Ringkasan operasional dan tugas staf BAZNAS hari ini.</p>
      </motion.div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* SOP Table */}
        <motion.div variants={FADE_IN_UP} className="h-full">
          <Card className="p-0 border-zinc-100 overflow-hidden shadow-sm rounded-[24px] h-full flex flex-col">
            <div className="flex justify-between items-center p-6 pb-4">
              <h3 className="text-lg font-bold text-zinc-800 flex items-center gap-2">
                <FileText className="h-5 w-5 text-baznas-green" /> Pengajuan SOP
              </h3>
              <Button variant="ghost" className="text-baznas-green font-bold text-sm hover:bg-baznas-green-20">
                Lihat Semua
              </Button>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left">
                <thead className="bg-baznas-green/5 border-b border-zinc-100">
                  <tr className="text-[11px] uppercase font-black text-zinc-500 tracking-widest">
                    <th className="px-6 py-4 text-center">JUDUL SOP</th>
                    <th className="px-6 py-4 text-center">STATUS</th>
                    <th className="px-6 py-4 text-center">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {[
                    { title: "SOP Penyaluran Zakat Fitrah", subtitle: "Terakhir diubah: 2 jam yang lalu", status: "warning", statusLabel: "REVIEW" },
                    { title: "Protokol Audit Internal", subtitle: "Versi 2.1", status: "success", statusLabel: "AKTIF" },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-zinc-50/30 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-zinc-800 group-hover:text-baznas-green transition-colors">{row.title}</span>
                          <span className="text-[11px] text-zinc-400 font-medium mt-1">{row.subtitle}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <div className="flex justify-center">
                          <Badge variant={row.status as BadgeVariant} className="px-3 py-1 text-[10px]">{row.statusLabel}</Badge>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <div className="flex justify-center gap-2">
                          <Link href="/permohonan/update" className="p-2 text-zinc-400 hover:text-baznas-green hover:bg-baznas-green-20 rounded-lg transition-all">
                            <Pencil className="h-4 w-4 cursor-pointer items-center" />
                          </Link>
                          <button
                            className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            onClick={() => setDeleteSopOpen(true)}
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
        <motion.div variants={FADE_IN_UP} className="h-full">
          <Card className="p-0  border-zinc-100 overflow-hidden shadow-sm rounded-[24px] h-full flex flex-col">
            <div className="flex justify-between items-center p-6 pb-4">
              <h3 className="text-lg font-bold text-zinc-800 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-baznas-yellow" /> Jadwal Meeting
              </h3>
              <Button variant="ghost" className="text-baznas-green font-bold text-sm hover:bg-baznas-green-20">
                Atur Jadwal
              </Button>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left">
                <thead className="bg-baznas-green/5 border-b border-zinc-100">
                  <tr className="text-[11px] uppercase font-black text-zinc-500 tracking-widest">
                    <th className="px-6 py-4 text-center">TANGGAL</th>
                    <th className="px-6 py-4 text-center">SUBJEK</th>
                    <th className="px-6 py-4 text-center">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {[
                    { date: "25 Okt", time: "09:00 WIB", subject: "Evaluasi Bulanan", room: "Ruang Rapat A" },
                    { date: "26 Okt", time: "14:00 WIB", subject: "Review SOP Baru", room: "Zoom Call" },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-zinc-50/30 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex flex-col min-w-[60px] w-fit">
                          <span className="text-sm font-bold text-zinc-800 leading-none mb-1">{row.date}</span>
                          <span className="text-[11px] font-medium text-zinc-400">{row.time}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                         <div className="flex flex-col">
                          <span className="text-sm font-bold text-zinc-800 group-hover:text-baznas-green transition-colors">{row.subject}</span>
                          <span className="text-[11px] text-zinc-400 font-medium mt-1">{row.room}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <div className="flex justify-center gap-2">
                          <Link href="/meeting/update" className="p-2 text-zinc-400 hover:text-baznas-green hover:bg-baznas-green-20 rounded-lg transition-all">
                            <Pencil className="h-4 w-4 cursor-pointer items-center" />
                          </Link>
                          <button
                            className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            onClick={() => setDeleteMeetingOpen(true)}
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
      </div>

      {/* User Management Table */}
      <motion.div variants={FADE_IN_UP}>
        <Card className="p-0 border-zinc-100 overflow-hidden shadow-sm rounded-[24px]">
          <div className="flex justify-between items-center p-6 pb-4">
            <div>
              <h3 className="text-lg font-bold text-zinc-800">Data Manajemen User</h3>
              <p className="text-xs text-zinc-500 font-medium mt-1">Status aktifitas tim terkini</p>
            </div>
            <Button variant="ghost" className="text-baznas-green font-bold text-sm hover:bg-baznas-green-20">
              Manajemen Semua
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-baznas-green/5 border-b border-zinc-100">
                <tr className="text-[11px] uppercase font-black text-zinc-500 tracking-widest">
                  <th className="px-6 py-4">NO</th>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">NAMA</th>
                  <th className="px-6 py-4">EMAIL</th>
                  <th className="px-6 py-4">ROLE</th>
                  <th className="px-6 py-4 text-center">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {[
                  { id: "234", name: "Achmad Hambali", email: "achmad.hambali@baznas.go.id", role: "Approver", status: "success", statusLabel: "Aktif" },
                  { id: "86", name: "Resti Vurwarin", email: "resti.v@baznas.go.id", role: "Admin", status: "success", statusLabel: "Aktif" },
                  { id: "66", name: "Novi Latifah", email: "novi.latifah@baznas.go.id", role: "Doc. Controller", status: "neutral", statusLabel: "Tidak Aktif" },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-zinc-50/30 transition-colors group">
                    <td className="px-6 py-5 text-sm text-zinc-500 font-medium">{i + 1}</td>
                    <td className="px-6 py-5 text-sm text-zinc-500 font-medium">{row.id}</td>
                    <td className="px-6 py-5 text-sm font-bold text-zinc-800 group-hover:text-baznas-green transition-colors">{row.name}</td>
                    <td className="px-6 py-5 text-sm text-zinc-500 font-medium">{row.email}</td>
                    <td className="px-6 py-5 text-sm text-zinc-500 font-medium">{row.role}</td>
                    <td className="px-6 py-5 text-center">
                      <div className="flex justify-center">
                        <Badge variant={row.status as BadgeVariant} className="px-4 py-1.5 text-[11px]">{row.statusLabel}</Badge>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>

      {/* Delete Confirmation Dialog SOP */}
      <ConfirmDialog
        open={deleteSopOpen}
        title="Hapus Pengajuan"
        message="Apakah anda yakin akan menghapus SOP ini?"
        subMessage="Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya"
        cancelLabel="Batal"
        onConfirm={() => setDeleteSopOpen(false)}
        onCancel={() => setDeleteSopOpen(false)}
      />

      {/* Delete Confirmation Dialog Meeting */}
      <ConfirmDialog
        open={deleteMeetingOpen}
        title="Hapus Jadwal Meeting"
        message="Apakah anda yakin akan menghapus jadwal meeting ini?"
        subMessage="Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya"
        cancelLabel="Batal"
        onConfirm={() => setDeleteMeetingOpen(false)}
        onCancel={() => setDeleteMeetingOpen(false)}
      />
    </motion.div>
  );
}
