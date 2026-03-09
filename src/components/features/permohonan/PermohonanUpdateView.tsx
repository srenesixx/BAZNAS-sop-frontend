"use client";

import React from "react";
import { motion, Variants } from "framer-motion";
import {
    ArrowLeft,
    Save,
    PlusCircle,
    ChevronDown,
    ShieldAlert,
    CheckCircle,
    Loader2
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
    riwayat?: { id: number; status: string; created_at: string; notes: string }[];
};

export default function PermohonanUpdateView() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [detail, setDetail] = React.useState<PengajuanDetail | null>(null);
    const [formData, setFormData] = React.useState({ title: '', description: '', division: '', status: '', type: 'Baru' });
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [saving, setSaving] = React.useState(false);

    const [hasAccess, setHasAccess] = React.useState(true);
    const [canApprove, setCanApprove] = React.useState(false);

    React.useEffect(() => {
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

        if (!hasPermission(roleList, 'Permohonan', 'U')) {
            setHasAccess(false);
        }
        setCanApprove(hasPermission(roleList, 'Approval', 'C'));

        const fetchDetail = async () => {
            try {
                const response = await api.get<{ data: PengajuanDetail }>(`/pengajuan/detail/${id}`);
                const data = response.data.data;
                setDetail(data);
                setFormData({
                    title: data.title || '',
                    description: data.description || '',
                    division: data.division || '',
                    status: data.status || '',
                    type: data.type || 'Baru'
                });
            } catch (error: unknown) {
                const err = error as { response?: { data?: { message?: string } }; message?: string };
                setError(err.response?.data?.message || err.message || "Gagal memuat detail pengajuan");
            } finally {
                setLoading(false);
            }
        };

        if (id && hasPermission(roleList, 'Permohonan', 'U')) {
            fetchDetail();
        } else if (!hasPermission(roleList, 'Permohonan', 'U')) {
            setLoading(false);
        }
    }, [id]);

    const handleUpdate = async () => {
        setSaving(true);
        try {
            await api.patch(`/pengajuan/update/${id}`, formData);
            router.push('/permohonan');
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } }; message?: string };
            alert("Gagal update: " + (err.response?.data?.message || err.message));
        } finally {
            setSaving(false);
        }
    };

    const handleApprove = async () => {
        if (!confirm("Yakin ingin menyetujui SOP ini?")) return;
        setSaving(true);
        try {
            await api.patch(`/pengajuan/approve/${id}`, { notes: "Disetujui" });
            router.push('/permohonan');
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } }; message?: string };
            alert("Gagal setujui: " + (err.response?.data?.message || err.message));
        } finally {
            setSaving(false);
        }
    };

    const handleDecline = async () => {
        const notes = prompt("Alasan penolakan:");
        if (!notes) return;
        setSaving(true);
        try {
            await api.patch(`/pengajuan/decline/${id}`, { notes });
            router.push('/permohonan');
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } }; message?: string };
            alert("Gagal menolak: " + (err.response?.data?.message || err.message));
        } finally {
            setSaving(false);
        }
    };

    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    if (!hasAccess) {
        return (
            <div className="max-w-5xl mx-auto py-20 text-center">
                <h2 className="text-2xl font-bold text-red-600">Akses Ditolak</h2>
                <p className="text-zinc-500 mt-2">Anda tidak memiliki izin mengupdate dokumen SOP ini.</p>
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
            <div className="max-w-5xl mx-auto py-20 text-center text-red-600 font-bold">{error || "Data tidak ditemukan"}</div>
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
                    <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Update Pengajuan SOP</h1>
                    <p className="text-zinc-500 font-medium text-sm">Perbarui data detail permohonan Standard Operating Procedure</p>
                </div>

                <div className="flex items-center gap-3">
                    <Link href={`/permohonan/${id}`}>
                        <Button variant="ghost" size="sm" className="w-fit gap-2 text-zinc-500 hover:text-zinc-800 font-semibold px-4 h-10 hover:bg-zinc-100/50 rounded-lg">
                            <ArrowLeft className="h-4 w-4" />
                            Kembali
                        </Button>
                    </Link>
                    <Button onClick={handleUpdate} disabled={saving} className="gap-2 rounded-lg px-6 h-10 bg-baznas-green hover:bg-baznas-green/90 text-white font-semibold flex items-center">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Update
                    </Button>
                </div>
            </motion.div>

            {/* Main Form Info Card */}
            <motion.div variants={itemVariants}>
                <Card className="p-6 md:p-8 shadow-sm border border-zinc-100 relative overflow-hidden rounded-lg bg-white">
                    <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* ID & Judul */}
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">ID</label>
                                <input
                                    type="text"
                                    defaultValue={detail.id || id}
                                    disabled
                                    className="w-full h-10 px-4 bg-zinc-50 border border-zinc-100 rounded-lg outline-none font-medium text-zinc-500 cursor-not-allowed"
                                />
                            </div>
                             <div className="space-y-1">
                                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">JUDUL</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full h-10 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all font-medium text-zinc-800"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">JENIS SOP</label>
                                <div className="relative group">
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full h-10 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all font-semibold text-zinc-700 appearance-none cursor-pointer"
                                    >
                                        <option value="Baru">Baru</option>
                                        <option value="Revisi">Revisi</option>
                                        <option value="Penghapusan">Penghapusan</option>
                                    </select>
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-hover:text-baznas-green transition-colors pointer-events-none" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">DESKRIPSI / TUJUAN</label>
                                <textarea
                                    rows={6}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full p-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all font-medium text-zinc-800 resize-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">STATUS</label>
                                <div className="relative group">
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full h-10 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all font-semibold text-zinc-700 appearance-none cursor-pointer"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="submitted">Submitted</option>
                                        <option value="approved">Approved</option>
                                        <option value="declined">Declined</option>
                                    </select>
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-hover:text-baznas-green transition-colors pointer-events-none" />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">DIVISI</label>
                                <input
                                    type="text"
                                    value={formData.division}
                                    onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                                    className="w-full h-10 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all font-medium text-zinc-800"
                                />
                            </div>

                        </div>
                    </form>
                </Card>
            </motion.div>

            {/* Approval Section */}
            {canApprove && detail.status !== 'approved' && detail.status !== 'declined' && (
                <motion.div variants={itemVariants} className="space-y-4">
                    <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Data Approval</h2>
                    <Card className="p-6 md:p-8 shadow-sm border border-zinc-100 relative overflow-hidden rounded-lg bg-white">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 flex-1">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">STATUS SAAT INI</label>
                                    <div className="pt-1">
                                        <Badge variant="warning">{(detail.status || "diproses").toUpperCase()}</Badge>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-medium text-zinc-400 italic">Membutuhkan persetujuan Anda</p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Button
                                    onClick={handleDecline}
                                    disabled={saving}
                                    className="gap-2 rounded-lg px-6 h-10 bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 font-semibold shadow-none"
                                >
                                    <ShieldAlert className="h-4 w-4" />
                                    Tolak SOP
                                </Button>
                                <Button
                                    onClick={handleApprove}
                                    disabled={saving}
                                    className="gap-2 rounded-lg px-6 h-10 bg-baznas-green hover:bg-baznas-green/90 text-white font-semibold shadow-lg shadow-baznas-green/20"
                                >
                                    <CheckCircle className="h-4 w-4" />
                                    Setujui SOP
                                </Button>
                            </div>
                        </div>
                    </Card>
                </motion.div>
            )}

            {/* Dokumen Section */}
            <motion.div variants={itemVariants} className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Dokumen</h2>
                    <Button variant="ghost" className="text-baznas-green hover:text-baznas-green hover:bg-baznas-green/10 text-sm font-semibold gap-2 px-3 py-1.5 h-auto">
                        <PlusCircle className="h-4 w-4" />
                        Tambah Dokumen
                    </Button>
                </div>
                <Card className="p-0 overflow-hidden border border-zinc-100 shadow-sm rounded-lg bg-white">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-zinc-50 border-b border-zinc-100">
                                <th className="px-6 py-3 text-[11px] font-black text-zinc-500 uppercase tracking-widest text-center w-16">NO</th>
                                <th className="px-6 py-3 text-[11px] font-black text-zinc-500 uppercase tracking-widest text-center w-32">ID</th>
                                <th className="px-6 py-3 text-[11px] font-black text-zinc-500 uppercase tracking-widest text-center">JUDUL</th>
                                <th className="px-6 py-3 text-[11px] font-black text-zinc-500 uppercase tracking-widest text-center w-32">ACTION</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-50">
                            <tr className="hover:bg-zinc-50/50 transition-colors">
                                <td className="px-6 py-4 text-sm font-medium text-zinc-600 text-center">1</td>
                                <td className="px-6 py-4 text-sm font-bold text-zinc-800 text-center">23</td>
                                <td className="px-6 py-4 text-sm font-medium text-zinc-700 text-center">{detail.title || "Dokumen"}</td>
                                <td className="px-6 py-4 text-sm text-center">
                                    <button className="text-red-500 hover:text-red-700 font-semibold transition-colors text-sm">
                                        Hapus
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </Card>
            </motion.div>

            {/* Riwayat Section */}
            <motion.div variants={itemVariants} className="space-y-4">
                <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Riwayat</h2>
                <Card className="p-0 overflow-hidden border border-zinc-100 shadow-sm rounded-lg bg-white">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-zinc-50 border-b border-zinc-100">
                                <th className="px-6 py-3 text-[11px] font-black text-zinc-500 uppercase tracking-widest text-center w-16">NO</th>
                                <th className="px-6 py-3 text-[11px] font-black text-zinc-500 uppercase tracking-widest text-center w-32">ID</th>
                                <th className="px-6 py-3 text-[11px] font-black text-zinc-500 uppercase tracking-widest text-center">STATUS</th>
                                <th className="px-6 py-3 text-[11px] font-black text-zinc-500 uppercase tracking-widest text-center">APPROVAL OLEH</th>
                                <th className="px-6 py-3 text-[11px] font-black text-zinc-500 uppercase tracking-widest text-center">TANGGAL</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-50">
                            <tr className="hover:bg-zinc-50/50 transition-colors">
                                <td className="px-6 py-4 text-sm font-medium text-zinc-600 text-center">1</td>
                                <td className="px-6 py-4 text-sm font-bold text-zinc-800 text-center">23</td>
                                <td className="px-6 py-4 text-center">
                                    <Badge variant="diproses" className="bg-blue-100 text-blue-700 hover:bg-blue-100">Diproses</Badge>
                                </td>
                                <td className="px-6 py-4 text-sm font-medium text-zinc-700 text-center">Kadiv</td>
                                <td className="px-6 py-4 text-sm font-medium text-zinc-500 text-center">24 Okt 2023</td>
                            </tr>
                        </tbody>
                    </table>
                </Card>
            </motion.div>
        </motion.div>
    );
}
