"use client";

import React, { useEffect, useState } from "react";
import { motion, Variants } from "framer-motion";
import {
  ArrowLeft,
  Edit3,
  FileText,
  Loader2,
  AlertCircle
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { hasPermission } from "@/types";

type PengajuanDetail = {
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
  submitter_username: string;
  riwayat?: any[];
};

export default function PermohonanDetailView() {
  const params = useParams();
  const id = params.id as string;

  const [detail, setDetail] = useState<PengajuanDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [hasAccess, setHasAccess] = useState(true);
  const [canUpdate, setCanUpdate] = useState(false);
  const [currentUserRoles, setCurrentUserRoles] = useState<string[]>([]);
  const router = useRouter();

  useEffect(() => {
    const localUserStr = sessionStorage.getItem('user');
    if (!localUserStr) {
      setHasAccess(false);
      setLoading(false);
      return;
    }
    const localUser = JSON.parse(localUserStr);
    const roles = localUser.role || localUser.roles || localUser.position || [];
    const roleList = Array.isArray(roles) ? roles.map((r: string) => String(r).toLowerCase()) : [String(roles).toLowerCase()];
    setCurrentUserRoles(roleList);

    if (!hasPermission(roleList, 'Permohonan', 'R')) {
      setHasAccess(false);
    }
    setCanUpdate(hasPermission(roleList, 'Permohonan', 'U'));

    const fetchDetail = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/pengajuan/detail/${id}`);
        setDetail(response.data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || "Gagal memuat detail pengajuan");
      } finally {
        setLoading(false);
      }
    };
    if (id && hasAccess) fetchDetail();
  }, [id, hasAccess]);

  const handleApproval = async (action: 'approve' | 'decline') => {
    const notes = prompt("Masukkan catatan (wajib):");
    if (!notes) return;
    try {
      setLoading(true);
      await api.patch(`/pengajuan/${action}/${params.id}`, { notes });
      alert(`SOP berhasil di-${action}`);
      router.push('/permohonan');
    } catch (error: any) {
      alert(`Gagal memproses: ${error.response?.data?.message || error.message}`);
      setLoading(false);
    }
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  if (!hasAccess) {
    return (
      <div className="max-w-5xl mx-auto py-20 text-center">
        <h2 className="text-2xl font-bold text-red-600">Akses Ditolak</h2>
        <p className="text-zinc-500 mt-2">Anda tidak memiliki izin melihat dokumen SOP ini.</p>
        <Link href="/permohonan">
          <Button variant="outline" className="mt-4">Kembali</Button>
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 text-baznas-green animate-spin" />
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Link href="/permohonan">
          <Button variant="ghost" size="sm" className="w-fit gap-2 -ml-2 text-zinc-500 hover:text-zinc-800 font-semibold px-2">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Button>
        </Link>
        <Card className="p-8 border-red-100 bg-red-50 text-red-600 flex flex-col items-center justify-center gap-4">
          <AlertCircle className="h-10 w-10" />
          <p className="font-bold">{error || "Data tidak ditemukan"}</p>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-5xl mx-auto space-y-8 pb-10"
    >
      {/* Header Section */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Detail <span className="text-baznas-green">Pengajuan SOP</span></h1>
          <p className="text-zinc-500 font-medium italic">Lihat rincian data permohonan Standard Operating Procedure</p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/permohonan">
            <Button variant="ghost" size="sm" className="w-fit gap-2 text-zinc-500 hover:text-zinc-800 font-semibold px-4 h-11 hover:bg-zinc-100/50 rounded-lg">
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Button>
          </Link>
          {canUpdate && (
            <Link href={`/permohonan/update/${id}`}>
              <Button className="gap-2 rounded-lg px-6 bg-baznas-green hover:bg-baznas-green/90 text-white shadow-lg shadow-baznas-green/20 h-11">
                <Edit3 className="h-4 w-4" />
                Update
              </Button>
            </Link>
          )}
          <Button className="gap-2 rounded-lg px-6 bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20 font-black h-11">
            <FileText className="h-4 w-4" />
            PDF
          </Button>
        </div>
      </motion.div>

      {/* Main Info Card */}
      <motion.div variants={itemVariants}>
        <Card className="p-8 shadow-xl shadow-zinc-200/50 border-zinc-100 relative overflow-hidden rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 relative z-10">
            {/* Column 1 */}
            <div className="space-y-8">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">ID</p>
                <h3 className="text-xl font-black text-zinc-800 tracking-tight">{detail.id}</h3>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">DIVISI / DEPARTEMEN</p>
                <p className="text-zinc-600 font-medium leading-relaxed">
                  {detail.division}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">JENIS</p>
                <h6 className="text-lg font-black text-zinc-600 tracking-tight">Standar Operational Procedure</h6>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">NOMOR DOKUMEN</p>
                <h6 className="text-lg font-black text-zinc-600 tracking-tight">{detail.document_number || "-"}</h6>
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-8">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">JUDUL</p>
                <h3 className="text-xl font-black text-zinc-800 tracking-tight">{detail.title}</h3>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">DESKRIPSI / TUJUAN</p>
                <p className="text-zinc-600 font-medium leading-relaxed whitespace-pre-wrap">
                  {detail.description}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">STATUS</p>
                <div className="pt-1">
                  <Badge variant={detail.status === 'approved' ? 'success' : detail.status === 'declined' ? 'error' : detail.status === 'draft' ? 'warning' : 'diproses'}>
                    {(detail.status || "diproses").toUpperCase()}
                  </Badge>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">PENGAJU</p>
                <h6 className="text-lg font-black text-zinc-600 tracking-tight">{detail.submitter_username || `ID Pengaju: ${detail.submitter_id}`}</h6>
              </div>
            </div>
          </div>

          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <FileText className="h-48 w-48 text-baznas-green" />
          </div>
        </Card>
      </motion.div>

      {/* Approval Info Section */}
      {(detail.status === 'approved' || detail.status === 'declined') && (
        <motion.div variants={itemVariants} className="space-y-4">
          <h2 className="text-xl font-black text-zinc-900 tracking-tight">Data Approval</h2>
          <Card className="p-6 md:p-8 shadow-xl shadow-zinc-200/50 border-zinc-100 relative overflow-hidden rounded-lg bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">STATUS APPROVAL</p>
                <div className="pt-1">
                  <Badge variant={detail.status === 'approved' ? 'success' : 'error'}>{(detail.status || "diproses").toUpperCase()}</Badge>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">DISETUJUI / DITOLAK TANGGAL</p>
                <p className="text-xs font-bold text-zinc-600 mt-1">
                  {detail.approved_at ? new Date(detail.approved_at).toLocaleString('id-ID') : '-'}
                </p>
              </div>
              {detail.reviewer_notes && (
                <div className="space-y-1 md:col-span-2">
                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">CATATAN REVIEWER</p>
                  <p className="text-zinc-600 italic font-medium p-4 bg-zinc-50 rounded-lg">{detail.reviewer_notes}</p>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Tombol Approval HANYA muncul buat Kadiv / Direktur kalau statusnya masih nunggu dia */}
      {(currentUserRoles.includes('kepala_divisi') || currentUserRoles.includes('direktur') || currentUserRoles.includes('admin')) &&
        detail.status !== 'approved' && detail.status !== 'declined' && (
          <motion.div variants={itemVariants} className="flex gap-4 mt-8">
            <Button
              onClick={() => handleApproval('approve')}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-2 font-bold h-12 rounded-lg"
            >
              Setuju (Approve)
            </Button>
            <Button
              onClick={() => handleApproval('decline')}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-2 font-bold h-12 rounded-lg"
            >
              Tolak (Decline)
            </Button>
          </motion.div>
        )}

      {/* Tampilan Riwayat (History) */}
      {detail.riwayat && detail.riwayat.length > 0 && (
        <motion.div variants={itemVariants} className="space-y-4">
          <h2 className="text-xl font-black text-zinc-900 tracking-tight">Riwayat Perjalanan SOP</h2>
          <Card className="p-6 md:p-8 shadow-xl shadow-zinc-200/50 border-zinc-100 relative overflow-hidden rounded-lg bg-white">
            <ol className="relative border-l border-zinc-200 ml-3 space-y-6">
              {detail.riwayat.map((r: any) => (
                <li key={r.id} className="ml-6">
                  <span className="absolute flex items-center justify-center w-6 h-6 bg-baznas-green/20 rounded-full -left-3 ring-4 ring-white">
                    <div className="w-2 h-2 rounded-full bg-baznas-green" />
                  </span>
                  <h3 className="mb-1 text-sm font-bold text-zinc-900 uppercase">Status: {r.status}</h3>
                  <time className="block mb-2 text-xs font-semibold leading-none text-zinc-400">
                    {new Date(r.created_at).toLocaleString('id-ID')}
                  </time>
                  <p className="mb-4 text-sm font-medium text-zinc-500">{r.notes}</p>
                </li>
              ))}
            </ol>
          </Card>
        </motion.div>
      )}

      {/* Dokumen Section */}
      <motion.div variants={itemVariants} className="space-y-4">
        <h2 className="text-xl font-black text-zinc-900 tracking-tight">Dokumen Lampiran</h2>
        <Card className="p-0 overflow-hidden border-zinc-100 shadow-lg shadow-zinc-200/50">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center w-20">NO</th>
                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center w-32">ID</th>
                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center">JUDUL DOKUMEN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              <tr>
                <td colSpan={3} className="px-6 py-8 text-sm font-medium text-zinc-400 text-center italic">Belum ada lampiran dokumen untuk pengajuan ini.</td>
              </tr>
            </tbody>
          </table>
        </Card>
      </motion.div>
    </motion.div>
  );
}
