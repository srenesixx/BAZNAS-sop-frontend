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
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Calendar
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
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
  type: string;
  document_url: string | null;
  status: string;
  submitted_at: string;
  reviewed_at: string | null;
  approved_at: string | null;
  reviewer_notes: string | null;
  submitter_name: string;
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
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchPengajuans = async () => {
    try {
      setLoading(true);
      const response = await api.get('/pengajuan');
      if (response.data && response.data.data) {
        setPengajuans(response.data.data.items || response.data.data);
      }
    } catch (error: any) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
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
      let rolesArray: string[] = [];

      // Priority 1: User Roles Array (from backend user_roles table)
      if (Array.isArray(localUser.roles) && localUser.roles.length > 0) {
        rolesArray = localUser.roles.map(String);
      } 
      // Priority 2: User Position (field from users table)
      else if (localUser.position) {
        rolesArray = typeof localUser.position === 'string' && localUser.position.includes(',') 
          ? localUser.position.split(',').map((r: string) => r.trim()) 
          : [String(localUser.position)];
      }
      // Priority 3: Legacy Role field
      else if (localUser.role) {
        rolesArray = Array.isArray(localUser.role) ? localUser.role.map(String) : [String(localUser.role)];
      }

      const roleList = rolesArray.map((r: string) => r.toLowerCase().trim()).filter(Boolean);
      setCurrentUserRoles(roleList);
 
      const canRead = hasPermission(roleList, 'Permohonan', 'R');
      setCanCreate(hasPermission(roleList, 'Permohonan', 'C'));
      setCanUpdate(hasPermission(roleList, 'Permohonan', 'U'));
      setCanDelete(hasPermission(roleList, 'Permohonan', 'D'));
 
      if (canRead) {
        fetchPengajuans();
      } else {
        const detectedRoles = roleList.length > 0 ? roleList.join(', ') : 'Tidak ada role terdeteksi';
        setError(`Akses Ditolak. Role [${detectedRoles}] tidak memiliki izin membaca data permohonan.`);
        setLoading(false);
      }
    } catch (e: any) {
      setError("Akses Ditolak. Sesi tidak valid atau format data user salah.");
      setLoading(false);
    }
  }, []);

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/pengajuan/hapus/${itemToDelete}`);
      setPengajuans(pengajuans.filter(p => p.id !== itemToDelete));
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    } catch (error: any) {
      alert("Gagal menghapus permohonan");
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusVariant = (status: string) => {
    if (!status) return 'diproses';
    switch (status) {
      case 'approved': return 'success';
      case 'declined': return 'error';
      case 'draft':
      case 'returned_to_amil':
      case 'returned_to_staff':
      case 'returned_to_kadiv': 
        return 'warning';
      case 'proses':
      case 'reviewed':
        return 'proceed';
      default: return 'diproses';
    }
  };

  const stats = [
    { label: "Total SOP", value: pengajuans.length.toString(), icon: FileText, color: "text-zinc-600", bg: "bg-zinc-100" },
    { label: "Sedang Diproses", value: pengajuans.filter(p => ['submitted', 'proses', 'reviewed', 'returned_to_staff', 'returned_to_kadiv'].includes(p.status)).length.toString(), icon: Clock, color: "text-baznas-yellow", bg: "bg-baznas-yellow-20" },
    { label: "Sudah Selesai", value: pengajuans.filter(p => p.status === 'approved').length.toString(), icon: CheckCircle2, color: "text-baznas-green", bg: "bg-baznas-green-20" },
    { label: "Ditolak/Revisi", value: pengajuans.filter(p => ['declined', 'returned_to_amil'].includes(p.status)).length.toString(), icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
  ];

  const filteredPengajuans = pengajuans.filter((p) => {
    const term = searchTerm.toLowerCase();
    return p.title.toLowerCase().includes(term) || (p.document_number && p.document_number.toLowerCase().includes(term));
  });

  // Pagination Logic
  const totalItems = filteredPengajuans.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedPengajuans = filteredPengajuans.slice(startIndex, startIndex + itemsPerPage);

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
              <thead className="bg-baznas-green-20">
                <tr className="border-b border-zinc-100">
                  <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center">Judul SOP</th>
                  <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center">Tipe & Prioritas</th>
                  <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center">Status</th>

                  {/* Kolom Aksi muncul untuk Kadiv, Direktur, Amil, atau Staff */}
                  {(currentUserRoles.includes('kepala_divisi') || 
                    currentUserRoles.includes('direktur') || 
                    currentUserRoles.includes('amil') || 
                    currentUserRoles.includes('staff') || 
                    currentUserRoles.includes('staf_sisdur')) && (
                    <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center">Aksi</th>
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
                paginatedPengajuans.map((app, i) => (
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
                            <span className="text-zinc-800 text-xs">Oleh: {app.submitter_name || `ID ${app.submitter_id}`}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-xs font-bold text-baznas-green bg-baznas-green/10 px-3 py-1 rounded-full">{app.type}</span>
                          <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-tighter">{app.division}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <Badge variant={getStatusVariant(app.status)}>
                          {app.status.toUpperCase()}
                        </Badge>
                      </td>
                      {/* Sel Aksi dirender jika user punya hak */}
                      {(currentUserRoles.includes('kepala_divisi') || 
                        currentUserRoles.includes('direktur') || 
                        currentUserRoles.includes('amil') || 
                        currentUserRoles.includes('staff') || 
                        currentUserRoles.includes('staf_sisdur')) && (
                        <td className="px-6 py-5 text-center">
                          <div className="flex items-center justify-center gap-2 transition-all">

                            {/* Tombol Lihat Detail: Semua bisa yang punya akses */}
                            <Link href={`/permohonan/${app.id || app.uuid}`}>
                              <Button variant="ghost" size="sm" className="h-9 px-3 rounded-xl hover:bg-zinc-100 bg-white shadow-sm border border-zinc-100 gap-2">
                                <Eye className="h-4 w-4 text-zinc-500" />
                                <span className="text-xs text-zinc-500 font-bold">Detail</span>
                              </Button>
                            </Link>

                            {/* Tombol Atur Meeting: HANYA untuk Staff & Status Reviewed */}
                            {(currentUserRoles.includes('staff') || currentUserRoles.includes('staf_sisdur')) && 
                             (app.status === 'reviewed') && (
                              <Link href={`/meeting/baru?sop_id=${app.id}`}>
                                <Button size="sm" className="h-9 px-3 rounded-xl bg-baznas-green/10 text-baznas-green hover:bg-baznas-green hover:text-white shadow-sm font-bold text-xs gap-2 transition-colors">
                                  <Calendar className="h-4 w-4" />
                                  Atur Meeting
                                </Button>
                              </Link>
                            )}

                            {/* Tombol Review/Approve: HANYA buat Kadiv & Direktur */}
                            {(currentUserRoles.includes('kepala_divisi') || currentUserRoles.includes('direktur') || currentUserRoles.includes('admin')) && 
                             (['proses', 'returned_to_kadiv', 'reviewed', 'submitted'].includes(app.status)) && (
                              <Link href={`/permohonan/${app.id || app.uuid}`}>
                                <Button size="sm" className="h-9 px-3 rounded-xl bg-baznas-yellow/10 text-baznas-yellow hover:bg-baznas-yellow hover:text-white shadow-sm font-bold text-xs transition-colors">
                                  Review SOP
                                </Button>
                              </Link>
                            )}

                            {/* Tombol Edit/Delete: Untuk Amil (pemilik), Staff, Kadiv, Direktur */}
                            {((currentUserRoles.includes('amil') && ['draft', 'returned_to_amil'].includes(app.status)) || 
                              currentUserRoles.includes('staff') || 
                              currentUserRoles.includes('staf_sisdur') || 
                              currentUserRoles.includes('kepala_divisi') || 
                              currentUserRoles.includes('direktur') ||
                              currentUserRoles.includes('admin')) && (
                              <>
                                <Link href={`/permohonan/update/${app.id || app.uuid}`}>
                                  <Button variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-xl hover:bg-zinc-100 bg-white shadow-sm border border-zinc-100">
                                    <Edit3 className="h-4 w-4 text-zinc-500" />
                                  </Button>
                                </Link>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-9 w-9 p-0 rounded-xl hover:bg-red-50 bg-white shadow-sm border border-zinc-100 group/del"
                                  onClick={() => {
                                      setItemToDelete(app.id);
                                      setIsDeleteModalOpen(true);
                                  }}
                                >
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
          <div className="p-6 bg-white border-t border-zinc-100 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col">
              <p className="text-[12px] font-black text-zinc-400 tracking-tight">
                Menampilkan <span className="text-zinc-400">{totalItems === 0 ? 0 : `${startIndex + 1}-${Math.min(startIndex + itemsPerPage, totalItems)}`}</span> dari <span className="text-zinc-400">{totalItems}</span> Data
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                disabled={currentPage === 1}
                variant="ghost"
                className="h-10 w-10 p-0 rounded-lg border border-zinc-100 disabled:opacity-30 hover:bg-zinc-50 transition-all cursor-pointer"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              >
                <ChevronLeft className="h-4 w-4 text-zinc-600" />
              </Button>

              <div className="flex items-center gap-1.5 px-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-10 w-10 rounded-lg text-xs font-black transition-all transform active:scale-90 cursor-pointer ${currentPage === page
                      ? 'bg-baznas-green text-white shadow-lg shadow-baznas-green/20 scale-110'
                      : 'text-zinc-400 hover:bg-zinc-50 hover:text-zinc-600'
                      }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <Button
                disabled={currentPage === totalPages || totalPages === 0}
                variant="ghost"
                className="h-10 w-10 p-0 rounded-lg border border-zinc-100 disabled:opacity-30 hover:bg-zinc-50 transition-all cursor-pointer"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              >
                <ChevronRight className="h-4 w-4 text-zinc-600" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
            setIsDeleteModalOpen(false);
            setItemToDelete(null);
        }}
        title="Konfirmasi Hapus"
      >
        <div className="space-y-6 pt-4 p-2">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3 text-red-800">
                <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
                <p className="text-sm font-medium">
                    Apakah Anda yakin ingin menghapus permohonan ini? Tindakan ini tidak dapat dibatalkan.
                </p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => { setIsDeleteModalOpen(false); setItemToDelete(null); }} className="rounded-lg px-6 font-bold">
                    Batal
                </Button>
                <Button onClick={handleDelete} disabled={isDeleting} className="bg-red-600 hover:bg-red-700 text-white rounded-lg px-6 font-bold disabled:opacity-70">
                    {isDeleting ? "Menghapus..." : "Ya, Hapus"}
                </Button>
            </div>
        </div>
      </Modal>

    </div>
  );
}
