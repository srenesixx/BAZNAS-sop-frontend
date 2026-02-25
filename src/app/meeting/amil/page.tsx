"use client";

import { useState, useRef, useEffect } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  ChevronDown,
  Check,
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  Wifi,
  WifiOff,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const FADE_IN_UP = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: "easeOut" },
};

const STAGGER_CHILDREN = {
  animate: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

type StatusType = "terlaksana" | "terjadwal" | "dibatalkan";

interface Meeting {
  no: number;
  id: number;
  sop: string;
  subject: string;
  tanggal: string;
  waktu: string;
  status: StatusType;
  statusLabel: string;
  mode: "online" | "offline";
}

const MEETINGS: Meeting[] = [
  {
    no: 1,
    id: 234,
    sop: "Prosedur pengembangan aplikasi",
    subject: "Meeting tahap 1",
    tanggal: "12/12/2025",
    waktu: "10.00 - 12.00",
    status: "terlaksana",
    statusLabel: "TERLAKSANA",
    mode: "online",
  },
  {
    no: 2,
    id: 76,
    sop: "Prosedur pengembangan aplikasi",
    subject: "Meeting progress kedua",
    tanggal: "21/12/2025",
    waktu: "10.00 - 12.00",
    status: "terjadwal",
    statusLabel: "TERJADWAL",
    mode: "online",
  },
  {
    no: 3,
    id: 86,
    sop: "Prosedur penyaluran",
    subject: "Koordinasi perdana",
    tanggal: "23/12/2025",
    waktu: "10.00 - 12.00",
    status: "terjadwal",
    statusLabel: "TERJADWAL",
    mode: "offline",
  },
];

const STATUS_OPTIONS: { label: string; value: StatusType | "semua" }[] = [
  { label: "Semua Status", value: "semua" },
  { label: "Terlaksana", value: "terlaksana" },
  { label: "Terjadwal", value: "terjadwal" },
  { label: "Dibatalkan", value: "dibatalkan" },
];

const statCards = [
  {
    label: "JUMLAH MEETING",
    value: 3,
    icon: Calendar,
    color: "text-baznas-green",
    bg: "bg-baznas-green-20",
  },
  {
    label: "TERLAKSANA",
    value: 1,
    icon: CheckCircle,
    color: "text-baznas-green",
    bg: "bg-baznas-green-20",
  },
  {
    label: "TERJADWAL",
    value: 2,
    icon: Clock,
    color: "text-baznas-yellow",
    bg: "bg-baznas-yellow-20",
  },
  {
    label: "DIBATALKAN",
    value: 0,
    icon: XCircle,
    color: "text-red-500",
    bg: "bg-red-50",
  },
  {
    label: "ONLINE",
    value: 2,
    icon: Wifi,
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    label: "OFFLINE",
    value: 1,
    icon: WifiOff,
    color: "text-zinc-500",
    bg: "bg-zinc-100",
  },
];

export default function MeetingAmilPage() {
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<StatusType | "semua">("semua");
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = MEETINGS.filter((row) => {
    const matchSearch =
      search === "" ||
      row.sop.toLowerCase().includes(search.toLowerCase()) ||
      row.subject.toLowerCase().includes(search.toLowerCase());
    const matchStatus = selectedStatus === "semua" || row.status === selectedStatus;
    return matchSearch && matchStatus;
  });

  const selectedLabel =
    STATUS_OPTIONS.find((o) => o.value === selectedStatus)?.label ?? "Filter";

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={STAGGER_CHILDREN}
      className="space-y-8 pb-12"
    >
      {/* Page Header */}
      <motion.div variants={FADE_IN_UP} className="space-y-1.5">
        <h1 className="text-4xl font-extrabold text-zinc-900 tracking-tight">
          Daftar Meeting
        </h1>
      </motion.div>

      {/* Stat Cards */}
      <motion.div
        variants={FADE_IN_UP}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
      >
        {statCards.map((stat) => (
          <Card
            key={stat.label}
            className="flex flex-col items-center justify-center gap-2 py-5 px-4 border border-zinc-100 rounded-2xl shadow-sm bg-white text-center"
          >
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
              {stat.label}
            </p>
            <p className="text-3xl font-extrabold text-zinc-900">{stat.value}</p>
          </Card>
        ))}
      </motion.div>

      {/* Main Content Card */}
      <motion.div variants={FADE_IN_UP}>
        <Card className="border border-zinc-100 rounded-[24px] overflow-hidden shadow-sm bg-white">
          {/* Filter Bar */}
          <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/30 flex items-center gap-4">
            {/* Filter Dropdown */}
            <div className="relative" ref={filterRef}>
              <button
                onClick={() => setFilterOpen((prev) => !prev)}
                className={`flex items-center gap-2 font-bold text-sm px-5 py-2.5 rounded-xl border transition-all shadow-sm ${
                  selectedStatus !== "semua"
                    ? "bg-baznas-green text-white border-baznas-green shadow-baznas-green/20"
                    : "bg-white text-zinc-400 border-zinc-200 hover:bg-zinc-50"
                }`}
              >
                <Filter
                  className={`h-4 w-4 ${
                    selectedStatus !== "semua" ? "text-white" : "text-zinc-400"
                  }`}
                />
                <span>{selectedLabel}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    filterOpen ? "rotate-180" : ""
                  } ${selectedStatus !== "semua" ? "text-white" : "text-zinc-400"}`}
                />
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
                        className={`w-full flex items-center justify-between px-5 py-3.5 text-sm font-bold transition-colors ${
                          selectedStatus === opt.value
                            ? "bg-baznas-green-20 text-baznas-green"
                            : "text-zinc-600 hover:bg-zinc-50"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selectedStatus === opt.value && (
                          <Check className="h-4 w-4 text-baznas-green" />
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="keyword..."
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-baznas-green/20 transition-all font-medium shadow-sm"
              />
            </div>

            {/* Search Button */}
            <button className="flex items-center gap-2 bg-baznas-green hover:bg-baznas-green-125 text-white px-7 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-baznas-green/20 whitespace-nowrap">
              <Search className="h-4 w-4" />
              Cari
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-baznas-green/5 border-b border-zinc-100 text-[11px] uppercase font-black text-zinc-500 tracking-[0.15em]">
                  <th className="px-6 py-4 text-center">No</th>
                  <th className="px-6 py-4 text-center">ID</th>
                  <th className="px-6 py-4 text-center">SOP</th>
                  <th className="px-6 py-4 text-center">Subject</th>
                  <th className="px-6 py-4 text-center">Tanggal</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center">
                      <p className="text-zinc-400 font-bold text-sm">
                        Tidak ada meeting yang sesuai dengan filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((row, i) => (
                    <tr
                      key={i}
                      className="group hover:bg-zinc-50/50 transition-colors"
                    >
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-bold text-zinc-500">
                          {row.no}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-bold text-zinc-600">
                          {row.id}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-zinc-600 group-hover:text-baznas-green transition-colors">{row.sop}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-zinc-800 group-hover:text-baznas-green transition-colors">
                          {row.subject}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col items-center">
                          <span className="text-sm font-bold text-zinc-700">
                            {row.tanggal}
                          </span>
                          <span className="text-xs text-zinc-400 font-medium">
                            {row.waktu}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center">
                          <Badge
                            variant={row.status}
                            className="px-4 py-1 text-[10px]"
                          >
                            {row.statusLabel}
                          </Badge>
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
              Showing{" "}
              <span className="text-zinc-400">1 to {filtered.length}</span> of{" "}
              <span className="text-zinc-400">{filtered.length}</span> entries
            </p>
            <div className="flex items-center gap-2">
              <button
                className="p-2.5 border border-zinc-200 rounded-xl text-zinc-400 hover:bg-zinc-50 transition-all disabled:opacity-50"
                disabled
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button className="h-10 w-10 flex items-center justify-center bg-baznas-green text-white rounded-xl text-sm font-black shadow-md shadow-baznas-green/20">
                1
              </button>
              <button className="p-2.5 border border-zinc-200 rounded-xl text-zinc-800 hover:bg-zinc-50 transition-all">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
