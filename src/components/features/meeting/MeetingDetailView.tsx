"use client";

import React, { useState, useEffect } from "react";
import { motion, Variants } from "framer-motion";
import { ArrowLeft, Pencil, Loader2, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import { hasPermission } from "@/types";

interface MeetingDetailData {
    id?: string | number;
    meeting_id?: string | number;
    title?: string;
    subject?: string;
    meeting_date?: string;
    time?: string;
    type?: string;
    location?: string;
    status?: string;
    sop_title?: string;
    [key: string]: unknown;
}

export default function MeetingDetailView() {
    const params = useParams();
    const id = params.id as string;

    const [detail, setDetail] = useState<MeetingDetailData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [hasAccess, setHasAccess] = useState(true);
    const [canUpdate, setCanUpdate] = useState(false);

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

        if (!hasPermission(roleList, 'Meeting', 'R')) {
            setHasAccess(false);
        }
        setCanUpdate(hasPermission(roleList, 'Meeting', 'U'));

        const fetchMeeting = async () => {
            try {
                setLoading(true);
                const response = await api.get(`/meeting/detail/${id}`);
                setDetail(response.data?.data);
            } catch (error: unknown) {
                const err = error as { response?: { data?: { message?: string } }, message?: string };
                setError(err.response?.data?.message || err.message || "Gagal memuat detail meeting");
            } finally {
                setLoading(false);
            }
        };

        if (id && hasAccess) fetchMeeting();
        else if (!hasAccess) setLoading(false);
    }, [id, hasAccess]);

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
            <div className="max-w-4xl mx-auto py-20 text-center">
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
            <div className="max-w-4xl mx-auto flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 text-baznas-green animate-spin" />
            </div>
        );
    }

    if (error || !detail) {
        return (
            <div className="max-w-4xl mx-auto space-y-4 pt-4">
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

    const isDone = detail.status === 'done';

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-4xl mx-auto space-y-6 pb-10"
        >
            <div className="flex flex-col gap-2">
                <Link href="/meeting">
                    <Button variant="ghost" size="sm" className="w-fit gap-2 -ml-2 text-zinc-500 hover:text-zinc-800 font-semibold px-2">
                        <ArrowLeft className="h-4 w-4" />
                        Kembali
                    </Button>
                </Link>
            </div>

            <motion.div variants={itemVariants}>
                <Card className="p-6 md:p-8 shadow-sm border border-zinc-200 bg-white rounded-lg">
                    <h2 className="text-xl font-black text-zinc-900 mb-6">Jadwal meeting</h2>

                    <div className="border border-zinc-200 rounded-lg overflow-hidden mb-8">
                        <table className="w-full text-left text-sm">
                            <tbody className="divide-y divide-zinc-200">
                                <tr>
                                    <td className="px-6 py-4 font-bold text-zinc-700 w-1/3 bg-white">ID</td>
                                    <td className="px-6 py-4 font-medium text-zinc-600 bg-white">{detail.id || detail.meeting_id || id}</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 font-bold text-zinc-700 bg-white">SOP Terkait</td>
                                    <td className="px-6 py-4 font-medium text-zinc-600 bg-white">{detail.sop_title || '-'}</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 font-bold text-zinc-700 bg-white">Subject</td>
                                    <td className="px-6 py-4 font-medium text-zinc-600 bg-white">{detail.title || detail.subject || '-'}</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 font-bold text-zinc-700 bg-white">Tanggal</td>
                                    <td className="px-6 py-4 font-medium text-zinc-600 bg-white">
                                        {detail.meeting_date ? new Date(detail.meeting_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-'}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 font-bold text-zinc-700 bg-white">Waktu</td>
                                    <td className="px-6 py-4 font-medium text-zinc-600 bg-white">{detail.time || '-'}</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 font-bold text-zinc-700 bg-white">Jenis</td>
                                    <td className="px-6 py-4 font-medium text-zinc-600 bg-white">{detail.type || '-'}</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 font-bold text-zinc-700 bg-white">Tempat</td>
                                    <td className="px-6 py-4 font-medium text-zinc-600 bg-white">{detail.location || '-'}</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 font-bold text-zinc-700 bg-white">Status</td>
                                    <td className="px-6 py-4 bg-white">
                                        <Badge className={`rounded-lg py-1 px-3 border-none ${isDone ? 'bg-green-100 text-green-700 hover:bg-green-100' : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100'}`}>
                                            {isDone ? 'Selesai' : 'Mendatang'}
                                        </Badge>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="pt-8 flex justify-end">
                        {canUpdate && (
                            <Link href={`/meeting/update/${id}`}>
                                <Button className="px-8 h-11 rounded-lg bg-baznas-green hover:bg-baznas-green/90 text-white font-bold gap-2">
                                    <Pencil className="h-4 w-4" />
                                    Update
                                </Button>
                            </Link>
                        )}
                    </div>
                </Card>
            </motion.div>

        </motion.div>
    );
}
