"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit3,
  Trash2,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Download,
  MoreVertical,
  ChevronRight,
  AlertCircle
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import api from "@/lib/api";
import { hasPermission } from "@/types";

type Pengajuan = {
  id: number;
  uuid: string;
  title: string;
  description: string;
  document_number: string | null;
  submitter_id: number;
  division: string;
  status: string;
  submitted_at: string;
  reviewed_at: string | null;
  approved_at: string | null;
  reviewer_notes: string | null;
  submitter_username: string; // From join
};

export default function PermohonanView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [pengajuans, setPengajuans] = useState<Pengajuan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [canCreate, setCanCreate] = useState(false);
  const [canUpdate, setCanUpdate] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [currentUserRoles, setCurrentUserRoles] = useState<string[]>([]);

  const fetchPengajuans = async () => {
    try {
      setLoading(true);
      const response = await api.get('/pengajuan');
      if (response.data && response.data.data) {
        setPengajuans(response.data.data.items || response.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to load pengajuan data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const localUserStr = sessionStorage.getItem('user');
    if (!localUserStr) {
      setError("Akses Ditolak.");
      setLoading(false);
      return;
    }

    try {
      const localUser = JSON.parse(localUserStr);
      const roles = localUser.role || localUser.roles || localUser.position || [];
      const roleList = Array.isArray(roles) ? roles.map((r: string) => String(r).toLowerCase()) : [String(roles).toLowerCase()];
      setCurrentUserRoles(roleList);

      const canRead = hasPermission(roleList, 'Permohonan', 'R');
      setCanCreate(hasPermission(roleList, 'Permohonan', 'C'));
      setCanUpdate(hasPermission(roleList, 'Permohonan', 'U'));
      setCanDelete(hasPermission(roleList, 'Permohonan', 'D'));

      if (canRead) {
        fetchPengajuans();
      } else {
        setError("Akses Ditolak. Anda tidak memiliki izin membaca data permohonan.");
        setLoading(false);
      }
    } catch (e) {
      setError("Akses Ditolak. Sesi tidak valid.");
      setLoading(false);
    }
  }, []);

  const stats = [
    { label: "Total SOP", value: pengajuans.length.toString(), icon: FileText, color: "text-zinc-600", bg: "bg-zinc-100" },
    { label: "Sedang Diproses", value: pengajuans.filter(p => p.status === 'submitted').length.toString(), icon: Clock, color: "text-baznas-yellow", bg: "bg-baznas-yellow-20" },
    { label: "Sudah Selesai", value: pengajuans.filter(p => p.status === 'approved').length.toString(), icon: CheckCircle2, color: "text-baznas-green", bg: "bg-baznas-green-20" },
    { label: "Ditolak/Revisi", value: pengajuans.filter(p => p.status === 'declined').length.toString(), icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
  ];

  const filteredPengajuans = pengajuans.filter((p) => {
    const term = searchTerm.toLowerCase();
    return p.title.toLowerCase().includes(term) || (p.document_number && p.document_number.toLowerCase().includes(term));
  });

  return (
    <div className="space-y-10 pb-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-black text-zinc-900 tracking-tight"
          >
            Daftar <span className="text-baznas-green">Permohonan SOP</span>
          </motion.h1>
          <p className="text-zinc-500 font-medium text-lg">
            Manajemen dan pemantauan siklus hidup pengajuan dokumen SOP.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Tombol Ekspor: Tampil untuk Kadiv dan Direktur */}
          {(currentUserRoles.includes('kepala_divisi') || currentUserRoles.includes('direktur')) && (
            <Button variant="outline" className="hidden sm:flex gap-2 rounded-2xl border-zinc-200">
              <Download className="h-4 w-4" />
              Ekspor Laporan
            </Button>
          )}
          {/* Tombol SOP Baru: HANYA TAMPIL UNTUK AMIL */}
          {currentUserRoles.includes('amil') && (
            <Link href="/baru">
              <Button className="gap-2 rounded-2xl px-6 bg-baznas-green hover:bg-baznas-green/90 shadow-lg shadow-baznas-green/20 text-white">
                <Plus className="h-4 w-4" />
                SOP Baru
              </Button>
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-3">
          <AlertCircle className="h-5 w-5" />
          <p className="font-bold text-sm">{error}</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="relative group overflow-hidden">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} transition-transform group-hover:scale-110 duration-300`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                  <h3 className="text-3xl font-black text-zinc-900">{stat.value}</h3>
                </div>
              </div>
              <div className={`absolute -right-4 -bottom-4 h-24 w-24 rounded-full ${stat.bg} opacity-10 -z-10 blur-2xl`} />
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="space-y-6">
        {/* Filters Bar */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input
              placeholder="Cari Judul Pengajuan..."
              className="pl-11 py-6 bg-white border border-zinc-100 rounded-2xl outline-none focus:ring-4 focus:ring-baznas-green/5 transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <Button variant="outline" className="flex-1 md:flex-none gap-2 rounded-2xl border-zinc-200">
              <Filter className="h-4 w-4 text-zinc-400" />
              Filter
            </Button>
            <Button variant="outline" className="flex-1 md:flex-none gap-2 rounded-2xl border-zinc-200">
              Kategori
            </Button>
          </div>
        </div>

        {/* Table/List View */}
        <Card className="p-0 overflow-hidden border-zinc-100 shadow-xl shadow-zinc-200/40">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-100">
                  <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center">Tipe & Prioritas</th>
                  <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center">Status</th>

                  {/* Kolom Aksi HANYA muncul untuk Kadiv, Direktur, atau Amil pembuatnya */}
                  {(currentUserRoles.includes('kepala_divisi') || currentUserRoles.includes('direktur') || currentUserRoles.includes('amil')) && (
                    <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center">Aksi / Review</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-zinc-500 font-medium">Memuat data permohonan...</td>
                  </tr>
                ) : filteredPengajuans.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-zinc-500 font-medium">Belum ada pengajuan.</td>
                  </tr>
                ) : (
                  filteredPengajuans.map((app, i) => (
                    <motion.tr
                      key={app.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="hover:bg-zinc-50/50 transition-colors group"
                    >
                      <td className="px-6 py-5">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black bg-baznas-green/10 text-baznas-green px-2 py-0.5 rounded-md">ID: {app.id}</span>
                            <span className="text-xs font-bold text-zinc-400">{new Date(app.submitted_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          </div>
                          <span className="text-[15px] font-black text-zinc-800 tracking-tight leading-tight group-hover:text-baznas-green transition-colors">
                            {app.title}
                          </span>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-400 font-bold uppercase tracking-wider">
                            <span className="text-zinc-800 text-xs">Oleh: {app.submitter_username || `ID ${app.submitter_id}`}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <span className="text-xs font-bold text-zinc-600 bg-zinc-100 px-3 py-1 rounded-full">{app.division}</span>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <Badge variant={app.status === 'approved' ? 'success' : app.status === 'declined' ? 'error' : app.status === 'draft' ? 'warning' : 'diproses'}>
                          {app.status.toUpperCase()}
                        </Badge>
                      </td>
                      {/* Sel Aksi HANYA dirender jika user punya hak */}
                      {(currentUserRoles.includes('kepala_divisi') || currentUserRoles.includes('direktur') || currentUserRoles.includes('amil')) && (
                        <td className="px-6 py-5 text-center">
                          <div className="flex items-center justify-center gap-2 transition-all">

                            {/* Tombol Lihat Detail: Semua bisa yang punya akses */}
                            <Link href={`/permohonan/${app.id || app.uuid}`}>
                              <Button variant="ghost" size="sm" className="h-9 px-3 rounded-xl hover:bg-zinc-100 bg-white shadow-sm border border-zinc-100 gap-2">
                                <Eye className="h-4 w-4 text-zinc-500" />
                                <span className="text-xs text-zinc-500 font-bold">Detail</span>
                              </Button>
                            </Link>

                            {/* Tombol Review/Approve: HANYA buat Kadiv & Direktur */}
                            {(currentUserRoles.includes('kepala_divisi') || currentUserRoles.includes('direktur')) && app.status === 'diproses' && (
                              <Link href={`/permohonan/${app.id || app.uuid}`}>
                                <Button size="sm" className="h-9 px-3 rounded-xl bg-baznas-yellow/10 text-baznas-yellow hover:bg-baznas-yellow hover:text-white shadow-sm font-bold text-xs transition-colors">
                                  Review SOP
                                </Button>
                              </Link>
                            )}

                            {/* Tombol Edit/Delete: HANYA untuk Amil (pemilik dokumen) & status belum diapprove */}
                            {currentUserRoles.includes('amil') && app.status === 'diproses' && (
                              <>
                                <Link href={`/permohonan/update/${app.id || app.uuid}`}>
                                  <Button variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-xl hover:bg-zinc-100 bg-white shadow-sm border border-zinc-100">
                                    <Edit3 className="h-4 w-4 text-zinc-500" />
                                  </Button>
                                </Link>
                                <Button variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-xl hover:bg-red-50 bg-white shadow-sm border border-zinc-100 group/del">
                                  <Trash2 className="h-4 w-4 text-zinc-500 group-hover/del:text-red-500 shrink-0" />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      )}
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer Pagination */}
          <div className="p-5 bg-zinc-50/50 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest pl-2">
              Menampilkan <span className="text-zinc-900">5</span> dari <span className="text-zinc-900">124</span> Permohonan
            </p>
            <div className="flex gap-2">
              <Button disabled variant="outline" size="sm" className="rounded-xl h-10 px-4 text-xs font-black border-zinc-200">
                Sebelumnya
              </Button>
              <Button variant="outline" size="sm" className="rounded-xl h-10 px-4 text-xs font-black border-zinc-200 group">
                Selanjutnya <ChevronRight className="h-3 w-3 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
