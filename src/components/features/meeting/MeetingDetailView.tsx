"use client";

import React, { useState, useEffect } from "react";
import { motion, Variants } from "framer-motion";
import { 
  ArrowLeft, 
  Edit3, 
  Calendar, 
  MapPin, 
  Clock, 
  Tag, 
  FileText, 
  Users, 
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

interface MeetingDetailData {
    id: number;
    uuid: string;
    title: string;
    description: string;
    meeting_date: string;
    time: string;
    type: string;
    location: string;
    status: string;
    sop_title: string | null;
    sop_request_id: number | null;
    organizer_name: string;
    organizer_id: number;
    agenda: string;
    notes: string;
    minutes_url: string | null;
    participants: {
        id: number;
        user_id: number | null;
        guest_name: string | null;
        guest_email: string | null;
        role: string;
        full_name?: string;
        position?: string;
        division?: string;
    }[];
}

export default function MeetingDetailView() {
    const params = useParams();
    const id = params.id as string;
    const router = useRouter();

    const [detail, setDetail] = useState<MeetingDetailData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [hasAccess, setHasAccess] = useState(true);
    const [canUpdate, setCanUpdate] = useState(false);
    const [currentUserRoles, setCurrentUserRoles] = useState<string[]>([]);

    useEffect(() => {
        const localUserStr = sessionStorage.getItem('user');
        if (!localUserStr) {
            setHasAccess(false);
            setLoading(false);
            return;
        }

        const localUser = JSON.parse(localUserStr);
        let rolesArray: string[] = [];

        if (Array.isArray(localUser.roles) && localUser.roles.length > 0) {
            rolesArray = localUser.roles.map(String);
        } else if (localUser.position) {
            rolesArray = typeof localUser.position === 'string' && localUser.position.includes(',')
                ? localUser.position.split(',').map((r: string) => r.trim())
                : [String(localUser.position)];
        } else if (localUser.role) {
            rolesArray = Array.isArray(localUser.role) ? localUser.role.map(String) : [String(localUser.role)];
        }

        const roleList = rolesArray.map((r: string) => r.toLowerCase().trim()).filter(Boolean);
        setCurrentUserRoles(roleList);

        if (!hasPermission(roleList, 'Meeting', 'R')) {
            setHasAccess(false);
        }
        setCanUpdate(hasPermission(roleList, 'Meeting', 'U'));

        const fetchMeeting = async () => {
            try {
                setLoading(true);
                const response = await api.get<{ data: MeetingDetailData }>(`/meeting/detail/${id}`);
                setDetail(response.data.data);
            } catch (err: any) {
                const error = err as { response?: { data?: { message?: string } }, message?: string };
                setError(error.response?.data?.message || error.message || "Gagal memuat detail meeting");
            } finally {
                setLoading(false);
            }
        };

        if (id && hasAccess) fetchMeeting();
        else if (!hasAccess) setLoading(false);
    }, [id, hasAccess]);

    const getMinutesUrl = (path: string | null) => {
        if (!path) return "#";
        let baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
        const cleanPath = path.startsWith('/') ? path : `/${path}`;
        return `${baseUrl}${cleanPath}`;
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
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
        } catch (error: any) {
            window.open(url, '_blank');
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'completed':
            case 'done':
            case 'finished':
                return 'success';
            case 'cancelled':
                return 'error';
            case 'scheduled':
            case 'upcoming':
                return 'warning';
            case 'ongoing':
                return 'proceed';
            default:
                return 'diproses';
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
                <p className="text-zinc-500 mt-2">Anda tidak memiliki izin melihat data meeting ini.</p>
                <Link href="/meeting">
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
                <Link href="/meeting">
                    <Button variant="ghost" size="sm" className="w-fit gap-2 -ml-2 text-zinc-500 hover:text-zinc-800 font-semibold px-2">
                        <ArrowLeft className="h-4 w-4" /> Kembali
                    </Button>
                </Link>
                <Card className="p-8 border-red-100 bg-red-50 text-red-600 flex flex-col items-center justify-center gap-4">
                    <AlertCircle className="h-10 w-10" />
                    <p className="font-bold">{error || "Data meeting tidak ditemukan"}</p>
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
                    <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Detail <span className="text-baznas-green">Jadwal Meeting</span></h1>
                    <p className="text-zinc-500 font-medium italic">Lihat rincian agenda dan informasi pertemuan</p>
                </div>

                <div className="flex items-center gap-3">
                    <Link href="/meeting">
                        <Button variant="ghost" size="sm" className="w-fit gap-2 text-zinc-500 hover:text-zinc-800 font-semibold px-4 h-11 hover:bg-zinc-100/50 rounded-lg">
                            <ArrowLeft className="h-4 w-4" />
                            Kembali
                        </Button>
                    </Link>
                    {canUpdate && (
                        <Link href={`/meeting/update/${id}`}>
                            <Button className="gap-2 rounded-lg px-6 bg-baznas-green hover:bg-baznas-green/90 text-white shadow-lg shadow-baznas-green/20 h-11">
                                <Edit3 className="h-4 w-4" />
                                Update
                            </Button>
                        </Link>
                    )}
                    {detail.minutes_url && (
                        <Button 
                            onClick={async () => {
                                await handleDownload(getMinutesUrl(detail.minutes_url), `${detail.title.replace(/\s+/g, '_')}_Minutes.pdf`);
                            }}
                            className="gap-2 rounded-lg px-6 bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20 font-black h-11"
                        >
                            <FileText className="h-4 w-4" />
                            Notulensi
                        </Button>
                    )}
                </div>
            </motion.div>

            {/* Main Info Card */}
            <motion.div variants={itemVariants}>
                <Card className="p-8 shadow-xl shadow-zinc-200/50 border-zinc-100 relative overflow-hidden rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 relative z-10">
                        {/* Column 1 */}
                        <div className="space-y-8">
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">ID MEETING</p>
                                <h3 className="text-xl font-black text-zinc-800 tracking-tight">{detail.id}</h3>
                            </div>

                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">PENYELENGGARA</p>
                                <h6 className="text-lg font-black text-zinc-600 tracking-tight">{detail.organizer_name}</h6>
                            </div>

                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">WAKTU & TEMPAT</p>
                                <div className="space-y-2 pt-1">
                                    <div className="flex items-center gap-2 text-zinc-600 font-bold">
                                        <Calendar className="h-4 w-4 text-baznas-green" />
                                        {new Date(detail.meeting_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                    </div>
                                    <div className="flex items-center gap-2 text-zinc-600 font-bold">
                                        <Clock className="h-4 w-4 text-baznas-green" />
                                        {detail.time}
                                    </div>
                                    <div className="flex items-center gap-2 text-zinc-600 font-bold">
                                        <MapPin className="h-4 w-4 text-baznas-green" />
                                        {detail.location}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">SOP TERKAIT</p>
                                <h6 className="text-lg font-black text-zinc-600 tracking-tight">
                                    {detail.sop_title ? (
                                        <Link href={`/permohonan/${detail.sop_request_id}`} className="text-baznas-green hover:underline">
                                            {detail.sop_title}
                                        </Link>
                                    ) : "-"}
                                </h6>
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div className="space-y-8">
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">JUDUL MEETING</p>
                                <div className="flex items-center gap-3">
                                    <h3 className="text-xl font-black text-zinc-800 tracking-tight">{detail.title}</h3>
                                    <Badge variant="diproses" className="bg-baznas-green/10 text-baznas-green-dark border-none">{detail.type}</Badge>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">DESKRIPSI / TUJUAN</p>
                                <p className="text-zinc-600 font-medium leading-relaxed whitespace-pre-wrap">
                                    {detail.description || "-"}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">STATUS</p>
                                <div className="pt-1">
                                    <Badge variant={getStatusVariant(detail.status)}>
                                        {(detail.status || "scheduled").toUpperCase()}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Subtle background decoration */}
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Users className="h-48 w-48 text-baznas-green" />
                    </div>
                </Card>
            </motion.div>

            {/* Agenda & Notes Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <motion.div variants={itemVariants} className="space-y-4">
                    <h2 className="text-xl font-black text-zinc-900 tracking-tight">Agenda Meeting</h2>
                    <Card className="p-6 md:p-8 shadow-xl shadow-zinc-200/50 border-zinc-100 rounded-lg bg-white h-full">
                        <div className="space-y-1">
                            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">DETAIL AGENDA</p>
                            <p className="text-zinc-600 font-medium leading-relaxed whitespace-pre-wrap mt-2">
                                {detail.agenda || "Tidak ada agenda yang dicatat."}
                            </p>
                        </div>
                    </Card>
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-4">
                    <h2 className="text-xl font-black text-zinc-900 tracking-tight">Catatan Pendukung</h2>
                    <Card className="p-6 md:p-8 shadow-xl shadow-zinc-200/50 border-zinc-100 rounded-lg bg-white h-full">
                        <div className="space-y-1">
                            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-loose">CATATAN TAMBAHAN</p>
                            <p className="text-zinc-600 font-medium leading-relaxed whitespace-pre-wrap mt-2">
                                {detail.notes || "Tidak ada catatan tambahan."}
                            </p>
                        </div>
                    </Card>
                </motion.div>
            </div>

            {/* Participants Table */}
            <motion.div variants={itemVariants} className="space-y-4">
                <h2 className="text-xl font-black text-zinc-900 tracking-tight">Partisipan Meeting</h2>
                <Card className="p-0 overflow-hidden border-zinc-100 shadow-lg shadow-zinc-200/50">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-zinc-50 border-b border-zinc-100">
                                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest w-16 text-center">NO</th>
                                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest">NAMA LENGKAP</th>
                                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest">JABATAN</th>
                                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest">DIVISI</th>
                                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center">PERAN</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-50">
                            {detail.participants && detail.participants.length > 0 ? (
                                detail.participants.map((p, index) => (
                                    <tr key={index} className="hover:bg-zinc-50/50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium text-zinc-500 text-center">{index + 1}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-zinc-800">{p.full_name || p.guest_name || "-"}</span>
                                                {p.guest_email && <span className="text-[10px] font-medium text-zinc-400">{p.guest_email}</span>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-bold text-zinc-600">{p.position || "-"}</td>
                                        <td className="px-6 py-4 text-sm font-bold text-zinc-600">{p.division || (p.guest_name ? p.role : "-")}</td>
                                        <td className="px-6 py-4 text-center">
                                            <Badge variant="diproses" className="bg-zinc-100 text-zinc-600 border-none uppercase text-[10px]">
                                                {p.guest_name ? "Eksternal" : p.role}
                                            </Badge>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-sm font-medium text-zinc-400 text-center italic">Tidak ada partisipan terdaftar.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </Card>
            </motion.div>

            {/* Documents Section */}
            <motion.div variants={itemVariants} className="space-y-4">
                <h2 className="text-xl font-black text-zinc-900 tracking-tight">Lampiran Pertemuan</h2>
                <Card className="p-0 overflow-hidden border-zinc-100 shadow-lg shadow-zinc-200/50">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-zinc-50 border-b border-zinc-100">
                                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center w-20">NO</th>
                                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest">JUDUL DOKUMEN</th>
                                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center w-40">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-50">
                            {detail.minutes_url ? (
                                <tr className="hover:bg-zinc-50/50 transition-colors">
                                    <td className="px-6 py-4 text-sm font-medium text-zinc-600 text-center">1</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <FileText className="h-4 w-4 text-red-500" />
                                            <span className="text-sm font-black text-zinc-800">{detail.title}_Minutes_Meeting</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <a 
                                            href={getMinutesUrl(detail.minutes_url)} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-baznas-green hover:underline font-bold text-xs"
                                        >
                                            Lihat Dokumen
                                        </a>
                                    </td>
                                </tr>
                            ) : (
                                <tr>
                                    <td colSpan={3} className="px-6 py-8 text-sm font-medium text-zinc-400 text-center italic">Belum ada lampiran notulensi untuk meeting ini.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </Card>
            </motion.div>
        </motion.div>
    );
}
