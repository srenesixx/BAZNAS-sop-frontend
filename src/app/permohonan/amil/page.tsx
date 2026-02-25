"use client";

import { useState, useRef, useEffect } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Search, Filter, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const FADE_IN_UP = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: "easeOut" },
};

const STAGGER_CHILDREN = {
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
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

const STATUS_OPTIONS: { label: string; value: StatusType | "semua" }[] = [
  { label: "Semua Status", value: "semua" },
  { label: "Proses Review", value: "diproses" },
  { label: "Disetujui", value: "terlaksana" },
  { label: "Pending", value: "terjadwal" },
  { label: "Dibatalkan", value: "dibatalkan" },
];

export default function PermohonanAmilPage() {
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<StatusType | "semua">("semua");
  const [filterOpen, setFilterOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = ENTRIES.filter((row) => {
    const matchSearch = search === "" || row.judul.toLowerCase().includes(search.toLowerCase()) || row.pengaju.toLowerCase().includes(search.toLowerCase());
    const matchStatus = selectedStatus === "semua" || row.status === selectedStatus;
    return matchSearch && matchStatus;
  });

  const selectedLabel = STATUS_OPTIONS.find((o) => o.value === selectedStatus)?.label ?? "Filter";

  return (
    <motion.div initial="initial" animate="animate" variants={STAGGER_CHILDREN} className="space-y-8 pb-12">
      {/* Header Section */}
      <motion.div variants={FADE_IN_UP} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-4xl font-extrabold text-[#1a1c1e] tracking-tight">Pengajuan SOP</h1>
          <p className="text-zinc-500 font-medium text-lg">Kelola permohonan Standard Operating Procedure organisasi</p>
        </div>

        <button
          onClick={() => (window.location.href = "/permohonan/amil/step1")}
          className="flex items-center gap-2 bg-baznas-green hover:bg-baznas-green-125 text-white px-6 py-3.5 rounded-2xl font-bold transition-all shadow-lg shadow-baznas-green/20 group hover:cursor-pointer"
        >
          <Plus className="h-5 w-5 transition-transform group-hover:rotate-90" />
          <span>Tambah Pengajuan</span>
        </button>
      </motion.div>

      {/* Main Content Card */}
      <motion.div variants={FADE_IN_UP}>
        <Card className="border border-zinc-100 rounded-[24px] overflow-hidden shadow-sm bg-white">
          <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/30 flex items-center gap-4">
            {/* Filter Dropdown di sebelah kiri */}
            <div className="relative" ref={filterRef}>
              <button
                onClick={() => setFilterOpen((prev) => !prev)}
                className={`flex items-center gap-2 font-bold text-sm px-5 py-2.5 rounded-xl border transition-all shadow-sm ${
                  selectedStatus !== "semua" ? "bg-baznas-green text-white border-baznas-green shadow-baznas-green/20" : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50"
                }`}
              >
                <Filter className={`h-4 w-4 ${selectedStatus !== "semua" ? "text-white" : "text-zinc-400"}`} />
                <span>{selectedLabel}</span>
                <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${filterOpen ? "rotate-180" : ""} ${selectedStatus !== "semua" ? "text-white" : "text-zinc-400"}`} />
              </button>

              <AnimatePresence>
                {filterOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full mt-2 z-50 w-52 bg-white border border-zinc-200 rounded-2xl shadow-xl overflow-hidden"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => {
                          setSelectedStatus(opt.value);
                          setFilterOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-5 py-3.5 text-sm font-bold transition-colors ${selectedStatus === opt.value ? "bg-baznas-green-20 text-baznas-green" : "text-zinc-600 hover:bg-zinc-50"}`}
                      >
                        <span>{opt.label}</span>
                        {selectedStatus === opt.value && <Check className="h-4 w-4 text-baznas-green" />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Search bar di tengah */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari permohonan berdasarkan judul atau pengaju..."
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-baznas-green/20 transition-all font-medium shadow-sm"
              />
            </div>

            {/* Button Cari di sebelah kanan */}
            <button className="flex items-center gap-2 bg-baznas-green hover:bg-baznas-green-125 text-white px-7 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-baznas-green/20 whitespace-nowrap">
              <Search className="h-4 w-4" />
              Cari
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-baznas-green/5 border-b border-zinc-100">
                <tr className="text-[11px] uppercase font-black text-zinc-500 tracking-[0.15em]">
                  <th className="px-6 py-4 text-center">Tanggal</th>
                  <th className="px-6 py-4 text-center">Judul</th>
                  <th className="px-6 py-4 text-center">Pengaju</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center">
                      <p className="text-zinc-400 font-bold text-sm">Tidak ada permohonan yang sesuai dengan filter.</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((row, i) => (
                    <tr key={i} className="group hover:bg-zinc-50/50 transition-colors cursor-pointer" onClick={() => (window.location.href = `/permohonan/detail`)}>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-medium text-zinc-500">{row.tanggal}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-base font-medium text-zinc-800 tracking-tight leading-tight group-hover:text-baznas-green transition-colors">{row.judul}</span>
                          <span className="text-[12px] text-zinc-400 font-medium mt-1 uppercase tracking-wider">{row.divisi}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-zinc-700 group-hover:text-baznas-green transition-colors">{row.pengaju}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <Badge variant={row.status} className="px-5 py-1.5 text-[10px]">
                            {row.statusLabel}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-3">
                          <button className="p-2.5 text-baznas-green hover:bg-baznas-green-20 rounded-xl transition-all" title="Edit" onClick={(e) => { e.stopPropagation(); window.location.href = `/permohonan/update`; }}>
                            <Pencil className="h-5 w-5" />
                          </button>
                          <button
                            className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                            title="Hapus"
                            onClick={(e) => { e.stopPropagation(); setDeleteOpen(true); }}
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-6 py-4 border-t border-zinc-100 flex items-center justify-between">
            <p className="text-zinc-400 text-sm font-bold">
              Showing <span className="text-zinc-400">1 to 3</span> of <span className="text-zinc-400">12</span> entries
            </p>
            <div className="flex items-center gap-2">
              <button className="p-2.5 border border-zinc-200 rounded-xl text-zinc-400 hover:bg-zinc-50 transition-all disabled:opacity-50" disabled>
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button className="h-10 w-10 flex items-center justify-center bg-baznas-green text-white rounded-xl text-sm font-black shadow-md shadow-baznas-green/20">1</button>
              <button className="p-2.5 border border-zinc-200 rounded-xl text-zinc-800 hover:bg-zinc-50 transition-all">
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
          // TODO: handle actual delete logic
          setDeleteOpen(false);
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </motion.div>
  );
}
