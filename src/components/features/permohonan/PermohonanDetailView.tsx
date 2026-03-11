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
  type: string;
  document_url: string | null;
  status: string;
  submitted_at: string;
  reviewed_at: string | null;
  approved_at: string | null;
  reviewer_notes: string | null;
  submitter_name: string;
  riwayat?: { id: number; status: string; created_at: string; notes: string; created_by: string; actor_name?: string; actor_roles?: string }[];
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
    let rolesArray: string[] = [];

    // Priority 1: User Roles Array
    if (Array.isArray(localUser.roles) && localUser.roles.length > 0) {
      rolesArray = localUser.roles.map(String);
    }
    // Priority 2: User Position
    else if (localUser.position) {
      rolesArray = typeof localUser.position === 'string' && localUser.position.includes(',')
        ? localUser.position.split(',').map((r: string) => r.trim())
        : [String(localUser.position)];
    }
    // Priority 3: Legacy Role
    else if (localUser.role) {
      rolesArray = Array.isArray(localUser.role) ? localUser.role.map(String) : [String(localUser.role)];
    }

    const roleList = rolesArray.map((r: string) => r.toLowerCase().trim()).filter(Boolean);
    setCurrentUserRoles(roleList);

    if (!hasPermission(roleList, 'Permohonan', 'R')) {
      setHasAccess(false);
    }
    setCanUpdate(hasPermission(roleList, 'Permohonan', 'U'));

    const fetchDetail = async () => {
      try {
        setLoading(true);
        const response = await api.get<{ data: PengajuanDetail }>(`/pengajuan/detail/${id}`);
        setDetail(response.data.data);
      } catch (error: any) {
        const err = error as { response?: { data?: { message?: string } }; message?: string };
        setError(err.response?.data?.message || err.message || "Gagal memuat detail pengajuan");
      } finally {
        setLoading(false);
      }
    };
    if (id && hasAccess) fetchDetail();
  }, [id, hasAccess]);

  const getDocumentUrl = (path: string | null) => {
    if (!path) return "#";
    
    // Attempt to get API URL from env, or fallback to dynamic detection
    let baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    
    // Clean up baseUrl: remove trailing slash if present
    baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    
    // Ensure path starts with /
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    
    return `${baseUrl}${cleanPath}`;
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

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error: any) {
      // Fallback to simple open if fetch fails
      window.open(url, '_blank');
    }
  };

  const handleApproval = async (action: 'approve' | 'decline' | 'review') => {
    const notes = prompt("Masukkan catatan (wajib):");
    if (!notes) return;
    try {
      setLoading(true);
      await api.patch(`/pengajuan/${action}/${params.id}`, { notes });
      alert(`SOP berhasil di-${action}`);
      router.push('/permohonan');
    } catch (err: any) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      alert(`Gagal memproses: ${error.response?.data?.message || error.message}`);
      setLoading(false);
    }
  };

  const handleStaffAction = async (action: 'proceed' | 'reject') => {
    const notes = prompt(`Masukkan catatan untuk ${action} (wajib):`);
    if (!notes) return;
    try {
      setLoading(true);
      await api.patch(`/pengajuan/${action}/${params.id}`, { notes });
      alert(`SOP berhasil di-${action}`);
      router.push('/permohonan');
    } catch (err: any) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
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
          <Button 
            onClick={async () => {
              if (detail.document_url) {
                await handleDownload(getDocumentUrl(detail.document_url), `${detail.title.replace(/\s+/g, '_')}_SOP.pdf`);
              } else {
                alert("Tidak ada lampiran PDF untuk pengajuan ini.");
              }
            }}
            className="gap-2 rounded-lg px-6 bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20 font-black h-11"
          >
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
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">TANGGAL PENGAJUAN</p>
                <h6 className="text-lg font-black text-zinc-600 tracking-tight">
                  {new Date(detail.submitted_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </h6>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">KATEGORI DOKUMEN</p>
                <h6 className="text-lg font-black text-zinc-600 tracking-tight">Standard Operating Procedure (SOP)</h6>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">NOMOR DOKUMEN</p>
                <h6 className="text-lg font-black text-zinc-600 tracking-tight">{detail.document_number || "-"}</h6>
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-8">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">JUDUL & TIPE</p>
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-black text-zinc-800 tracking-tight">{detail.title}</h3>
                  <div className="flex flex-col items-center">
                    <Badge variant="diproses" className="bg-baznas-green/10 text-baznas-green border-none">{detail.type}</Badge>
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-tighter mt-1">{detail.division}</span>
                  </div>
                </div>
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
                  <Badge variant={getStatusVariant(detail.status)}>
                    {(detail.status || "diproses").toUpperCase()}
                  </Badge>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">PENGAJU</p>
                <h6 className="text-lg font-black text-zinc-600 tracking-tight">{detail.submitter_name || `ID Pengaju: ${detail.submitter_id}`}</h6>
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
                  <Badge variant={getStatusVariant(detail.status)}>
                    {(detail.status || "diproses").toUpperCase()}</Badge>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">DISETUJUI / DITOLAK TANGGAL</p>
                <p className="text-xs font-bold text-zinc-600 mt-1">
                  {detail.status === 'approved' 
                    ? (detail.approved_at ? new Date(detail.approved_at).toLocaleString('id-ID') : '-')
                    : (detail.reviewed_at ? new Date(detail.reviewed_at).toLocaleString('id-ID') : '-')}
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

      {/* Tombol Approval Direktur */}
      {(currentUserRoles.includes('direktur') || currentUserRoles.includes('admin')) &&
        (detail.status === 'reviewed') && (
          <motion.div variants={itemVariants} className="flex gap-4 mt-8">
            <Button
              onClick={() => handleApproval('approve')}
              className="bg-baznas-green hover:bg-baznas-green/90 text-white px-8 py-2 font-bold h-12 rounded-lg shadow-lg shadow-baznas-green/20"
            >
              Setuju (Approve)
            </Button>
            <Button
              onClick={() => handleApproval('decline')}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-2 font-bold h-12 rounded-lg shadow-lg shadow-red-600/20"
            >
              Tolak (Decline)
            </Button>
          </motion.div>
        )}

      {/* Tombol Review Kadiv */}
      {(currentUserRoles.includes('kepala_divisi') || currentUserRoles.includes('admin')) &&
        (detail.status === 'proses' || detail.status === 'returned_to_kadiv') && (
          <motion.div variants={itemVariants} className="flex gap-4 mt-8">
            <Button
              onClick={() => handleApproval('review')}
              className="bg-baznas-green hover:bg-baznas-green/90 text-white px-8 py-2 font-bold h-12 rounded-lg shadow-lg shadow-baznas-green/20"
            >
              Setuju (Review)
            </Button>
            <Button
              onClick={() => handleApproval('decline')}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-2 font-bold h-12 rounded-lg shadow-lg shadow-red-600/20"
            >
              Tolak (Decline)
            </Button>
          </motion.div>
        )}

      {/* Tombol Staff: Process & Reject */}
      {(currentUserRoles.includes('staff') || currentUserRoles.includes('staf_sisdur') || currentUserRoles.includes('admin')) &&
        (detail.status === 'submitted' || detail.status === 'returned_to_staff') && (
          <motion.div variants={itemVariants} className="flex gap-4 mt-8">
            <Button
              onClick={() => handleStaffAction('proceed')}
              className="bg-baznas-green hover:bg-baznas-green/90 text-white px-8 py-2 font-bold h-12 rounded-lg shadow-lg shadow-baznas-green/20"
            >
              Process
            </Button>
            <Button
              onClick={() => handleStaffAction('reject')}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-2 font-bold h-12 rounded-lg shadow-lg shadow-red-600/20"
            >
              Reject
            </Button>
          </motion.div>
        )}

      {/* Tampilan Riwayat (History) */}
      {detail.riwayat && detail.riwayat.length > 0 && (
        <motion.div variants={itemVariants} className="space-y-4">
          <h2 className="text-xl font-black text-zinc-900 tracking-tight">Riwayat Perjalanan SOP</h2>
          <Card className="p-6 md:p-8 shadow-xl shadow-zinc-200/50 border-zinc-100 relative overflow-hidden rounded-lg bg-white">
            <ol className="relative border-l-2 border-zinc-100 ml-3 space-y-8">
              {detail.riwayat.map((r, index) => {
                const statusColor: Record<string, string> = {
                  submitted: 'bg-blue-500',
                  proses: 'bg-baznas-yellow',
                  reviewed: 'bg-purple-500',
                  approved: 'bg-baznas-green',
                  declined: 'bg-red-500',
                  returned_to_amil: 'bg-orange-500',
                  returned_to_staff: 'bg-orange-500',
                  returned_to_kadiv: 'bg-orange-500',
                };
                const statusLabel: Record<string, string> = {
                  submitted: 'Diajukan',
                  proses: 'Diproses',
                  reviewed: 'Direview',
                  approved: 'Disetujui',
                  declined: 'Ditolak',
                  returned_to_amil: 'Dikembalikan ke Amil',
                  returned_to_staff: 'Dikembalikan ke Staff',
                  returned_to_kadiv: 'Dikembalikan ke Kadiv',
                };
                const dot = statusColor[r.status] || 'bg-zinc-400';
                const label = statusLabel[r.status] || r.status.toUpperCase();
                return (
                  <li key={r.id} className="ml-8">
                    <span className={`absolute flex items-center justify-center w-7 h-7 rounded-full -left-3.5 ring-4 ring-white ${dot}`}>
                      <span className="text-[10px] font-black text-white">{index + 1}</span>
                    </span>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full text-white ${dot}`}>
                          {label}
                        </span>
                        <span className="text-[11px] font-bold text-zinc-500">
                          oleh{' '}
                          <span className="text-zinc-800 font-black">{r.actor_name || r.created_by || '-'}</span>
                          {r.actor_roles && (
                            <span className="ml-1 px-1.5 py-0.5 bg-zinc-100 text-zinc-500 rounded text-[10px] font-bold uppercase tracking-wide">
                              {r.actor_roles}
                            </span>
                          )}
                        </span>
                      </div>
                      <time className="text-xs font-semibold text-zinc-400">
                        {new Date(r.created_at).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </time>
                      {r.notes && (
                        <p className="text-sm text-zinc-500 font-medium italic mt-1 p-3 bg-zinc-50 rounded-lg border border-zinc-100">
                          &ldquo;{r.notes}&rdquo;
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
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
              {detail.document_url ? (
                <tr className="hover:bg-zinc-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-zinc-600 text-center">1</td>
                  <td className="px-6 py-4 text-sm font-bold text-zinc-800 text-center">{detail.document_number || "-"}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-zinc-700">{detail.title}_SOP_Document</span>
                      <a 
                        href={getDocumentUrl(detail.document_url)} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-baznas-green hover:underline font-bold text-xs"
                      >
                        Lihat Dokumen
                      </a>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-sm font-medium text-zinc-400 text-center italic">Belum ada lampiran dokumen untuk pengajuan ini.</td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      </motion.div>
    </motion.div>
  );
}
