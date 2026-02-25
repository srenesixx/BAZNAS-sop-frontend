"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const STAGGER_CHILDREN = {
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const FADE_IN_UP = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: "easeOut" },
};

type StatusType = "diproses" | "terlaksana" | "terjadwal" | "dibatalkan";

interface Entry {
  tanggal: string;
  judul: string;
  divisi: string;
  pengaju: string;
  status: StatusType;
  statusLabel: string;
}

const ENTRIES: Entry[] = [
  {
    tanggal: "24 Okt 2023",
    judul: "SOP Penyaluran Zakat Fitrah",
    divisi: "Divisi Pendistribusian",
    pengaju: "Ahmad Subarkah",
    status: "diproses",
    statusLabel: "Proses Review",
  },
  {
    tanggal: "22 Okt 2023",
    judul: "SOP Pengadaan Barang IT",
    divisi: "Divisi Umum",
    pengaju: "Siti Aminah",
    status: "terlaksana",
    statusLabel: "Disetujui",
  },
  {
    tanggal: "20 Okt 2023",
    judul: "SOP Pelatihan Amil Zakat",
    divisi: "Divisi SDM",
    pengaju: "Budi Rahardjo",
    status: "terjadwal",
    statusLabel: "Pending",
  },
];

export default function PermohonanStaffPage() {
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <motion.div initial="initial" animate="animate" variants={STAGGER_CHILDREN} className="space-y-8 pb-12">
      {/* Header Section */}
      <motion.div variants={FADE_IN_UP} className="space-y-1.5">
        <h1 className="text-4xl font-extrabold text-[#1a1c1e] tracking-tight">Pengajuan SOP</h1>
        <p className="text-zinc-500 font-medium text-lg">Kelola permohonan Standard Operating Procedure organisasi</p>
      </motion.div>

      {/* Main Content Card */}
      <motion.div variants={FADE_IN_UP}>
        <Card className="border border-zinc-100 rounded-[24px] overflow-hidden shadow-sm bg-white p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-baznas-green/5 border-b border-zinc-100">
                <tr className="text-[11px] uppercase font-black text-zinc-500 tracking-widest">
                  <th className="px-6 py-4 text-left">TANGGAL</th>
                  <th className="px-6 py-4 text-left">JUDUL</th>
                  <th className="px-6 py-4 text-left">PENGAJU</th>
                  <th className="px-6 py-4 text-center">STATUS</th>
                  <th className="px-6 py-4 text-center">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {ENTRIES.map((row, i) => (
                  <tr 
                    key={i} 
                    className="group hover:bg-zinc-50/50 transition-colors cursor-pointer" 
                    onClick={() => (window.location.href = `/permohonan/detail`)}
                  >
                    <td className="px-6 py-6">
                      <span className="text-sm font-medium text-zinc-500">{row.tanggal}</span>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex flex-col">
                        <span className="text-[15px] font-bold text-zinc-800 tracking-tight leading-tight group-hover:text-baznas-green transition-colors">{row.judul}</span>
                        <span className="text-xs text-zinc-400 font-medium mt-1">{row.divisi}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <span className="text-sm font-medium text-zinc-700 group-hover:text-baznas-green transition-colors">{row.pengaju}</span>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex justify-center">
                        <Badge variant={row.status} className="px-4 py-1.5 text-[10px]">
                          {row.statusLabel}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex justify-center gap-2">
                        <button 
                          className="p-2 text-zinc-400 hover:text-baznas-green hover:bg-baznas-green-20 rounded-lg transition-all" 
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            window.location.href = `/permohonan/update`; 
                          }}
                        >
                          <Pencil className="h-4 w-4 shrink-0" />
                        </button>
                        <button
                          className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            setDeleteOpen(true); 
                          }}
                        >
                          <Trash2 className="h-4 w-4 shrink-0" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-6 py-4 border-t border-zinc-100 flex items-center justify-between">
            <p className="text-zinc-400 text-sm font-medium">
              Showing <span className="text-zinc-400">1 to {ENTRIES.length}</span> of <span className="text-zinc-400">{ENTRIES.length} entries</span>
            </p>
            <div className="flex items-center gap-2">
              <button className="p-2.5 border border-zinc-200 rounded-xl text-zinc-400 hover:bg-zinc-50 transition-all disabled:opacity-50" disabled>
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button className="h-10 w-10 flex items-center justify-center bg-baznas-green text-white rounded-xl text-sm font-black shadow-md shadow-baznas-green/20">1</button>
              <button className="p-2.5 border border-zinc-200 rounded-xl text-zinc-800 hover:bg-zinc-50 transition-all disabled:opacity-50" disabled>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteOpen}
        title="Hapus Pengajuan"
        message={`Apakah anda yakin akan menghapus SOP ini?`}
        subMessage="Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya"
        cancelLabel="Batal"
        onConfirm={() => {
          setDeleteOpen(false);
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </motion.div>
  );
}
