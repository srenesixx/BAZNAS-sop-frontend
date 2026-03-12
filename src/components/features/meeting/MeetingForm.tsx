"use client";

import React, { useState, useEffect } from "react";
import { motion, Variants } from "framer-motion";
import { ArrowLeft, UserPlus, X, ChevronDown, Check, Save, Loader2, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { hasPermission } from "@/types";

type Participant = {
    id: number;
    initials: string;
    name: string;
    division: string;
};

export default function MeetingForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const sopIdFromUrl = searchParams.get('sop_id');

    const [meetingData, setMeetingData] = useState({
        title: "",
        description: "",
        agenda: "",
        notes: "",
        meeting_date: "",
        time: "",
        endTime: "",
        location: "",
        type: "Online" as "Online" | "Offline",
        status: "scheduled",
        sop_request_id: "" as string | number,
    });

    const [sopRequests, setSopRequests] = useState<{ id: number; title: string }[]>([]);

    const [isAddParticipantOpen, setIsAddParticipantOpen] = useState(false);
    const [newParticipant, setNewParticipant] = useState({ name: "", division: "" });
    const [participants, setParticipants] = useState<Participant[]>([]);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasAccess, setHasAccess] = useState(true);

    useEffect(() => {
        const fetchSubmittedSops = async () => {
            try {
                // Fetch SOPs with status that might need meetings
                const response = await api.get('/pengajuan?status=reviewed');
                if (response.data && response.data.data) {
                    setSopRequests(response.data.data.items || response.data.data);
                }
            } catch (err: any) {
                // Error handled silently or via UI if needed
            }
        };
        fetchSubmittedSops();
    }, []);

    useEffect(() => {
        if (sopIdFromUrl) {
            setMeetingData(prev => ({ ...prev, sop_request_id: sopIdFromUrl }));
        }
    }, [sopIdFromUrl]);

    useEffect(() => {
        const timer = setTimeout(() => {
            const localUserStr = sessionStorage.getItem('user');
            if (!localUserStr) {
                setHasAccess(false);
                return;
            }

            const localUser = JSON.parse(localUserStr);
            const roles = localUser.role || localUser.roles || localUser.position || [];
            const roleList = Array.isArray(roles) ? roles.map((r: string) => String(r).toLowerCase()) : [String(roles).toLowerCase()];

            if (!hasPermission(roleList, 'Meeting', 'C')) {
                setHasAccess(false);
            }
        }, 0);

        return () => clearTimeout(timer);
    }, []);

    const handleAddParticipant = () => {
        if (newParticipant.name.trim() !== "") {
            const initials = newParticipant.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
            setParticipants([...participants, {
                id: Date.now(),
                initials: initials || "U",
                name: newParticipant.name,
                division: newParticipant.division
            }]);
            setNewParticipant({ name: "", division: "" });
            setIsAddParticipantOpen(false);
        }
    };

    const handleRemoveParticipant = (id: number) => {
        setParticipants(participants.filter(p => p.id !== id));
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);

        try {
            const localUser = JSON.parse(sessionStorage.getItem('user') || '{}');
            const payload = {
                title: meetingData.title,
                description: meetingData.description || meetingData.title,
                meetingDate: meetingData.meeting_date,
                time: `${meetingData.time} - ${meetingData.endTime} WIB`,
                location: meetingData.location,
                type: meetingData.type,
                agenda: meetingData.agenda,
                notes: meetingData.notes,
                status: meetingData.status,
                sopRequestId: meetingData.sop_request_id || null,
                organizerId: localUser.id || 1, 
                participants: participants.map(p => ({
                    userId: null,
                    guest_name: p.name,
                    role: p.division || "peserta"
                }))
            };

            await api.post(`/meeting/buat`, payload);
            router.push("/meeting");
        } catch (error: any) {
            const err = error as { response?: { data?: { message?: string } }; message?: string };
            setError(err.response?.data?.message || err.message || "Terjadi kesalahan saat membuat meeting");
            setSaving(false);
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
            <div className="max-w-4xl mx-auto py-20 text-center">
                <h2 className="text-2xl font-bold text-red-600">Akses Ditolak</h2>
                <p className="text-zinc-500 mt-2">Anda tidak memiliki izin membuat meeting baru.</p>
                <Link href="/meeting">
                    <Button variant="outline" className="mt-4">Kembali</Button>
                </Link>
            </div>
        );
    }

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
                <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Buat Jadwal Meeting Baru</h1>
            </div>

            <motion.div variants={itemVariants}>
                <Card className="p-6 md:p-8 shadow-sm border border-zinc-200">
                    <form onSubmit={handleCreate}>
                        {error && (
                            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-3">
                                <AlertCircle className="h-5 w-5 shrink-0" />
                                <p className="font-bold text-sm">{error}</p>
                            </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 mb-8">
                            {/* Column 1 */}
                            <div className="space-y-6 flex flex-col justify-between">
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Tanggal</label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            required
                                            value={meetingData.meeting_date}
                                            onChange={(e) => setMeetingData({ ...meetingData, meeting_date: e.target.value })}
                                            className="w-full h-11 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 cursor-pointer"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Waktu</label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="time"
                                            required
                                            value={meetingData.time}
                                            onChange={(e) => setMeetingData({ ...meetingData, time: e.target.value })}
                                            className="flex-1 h-11 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700"
                                        />
                                        <span className="text-zinc-400 font-bold text-xs">s.d</span>
                                        <input
                                            type="time"
                                            required
                                            value={meetingData.endTime}
                                            onChange={(e) => setMeetingData({ ...meetingData, endTime: e.target.value })}
                                            className="flex-1 h-11 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Subject</label>
                                    <input
                                        type="text"
                                        required
                                        value={meetingData.title}
                                        onChange={(e) => setMeetingData({ ...meetingData, title: e.target.value })}
                                        placeholder="Masukkan judul meeting..."
                                        className="w-full h-11 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 placeholder:font-medium placeholder:text-zinc-400"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Tempat</label>
                                    <input
                                        type="text"
                                        required
                                        value={meetingData.location}
                                        onChange={(e) => setMeetingData({ ...meetingData, location: e.target.value })}
                                        placeholder="Lokasi meeting..."
                                        className="w-full h-11 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 placeholder:font-medium placeholder:text-zinc-400"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">SOP Terkait</label>
                                    <div className="relative">
                                        <select
                                            value={meetingData.sop_request_id}
                                            onChange={(e) => setMeetingData({ ...meetingData, sop_request_id: e.target.value })}
                                            className="w-full h-11 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 cursor-pointer appearance-none"
                                        >
                                            <option value="">Pilih SOP...</option>
                                            {sopRequests.map((sop) => (
                                                <option key={sop.id} value={sop.id}>
                                                    {sop.title}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                                    </div>
                                </div>

                                <div className="space-y-3 pt-2">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Jenis</label>
                                    <div className="flex items-center gap-6">
                                        <label
                                            className="flex items-center gap-2 cursor-pointer font-semibold text-sm text-zinc-700 group"
                                            onClick={() => setMeetingData({ ...meetingData, type: "Online" })}
                                        >
                                            <div className={`h-5 w-5 rounded-full flex items-center justify-center transition-colors ${meetingData.type === "Online" ? "bg-baznas-green" : "border-2 border-zinc-200 bg-white group-hover:border-zinc-300"}`}>
                                                {meetingData.type === "Online" && <Check className="h-3 w-3 text-white" />}
                                            </div>
                                            Online
                                        </label>
                                        <label
                                            className="flex items-center gap-2 cursor-pointer font-semibold text-sm text-zinc-700 group"
                                            onClick={() => setMeetingData({ ...meetingData, type: "Offline" })}
                                        >
                                            <div className={`h-5 w-5 rounded-full flex items-center justify-center transition-colors ${meetingData.type === "Offline" ? "bg-baznas-green" : "border-2 border-zinc-200 bg-white group-hover:border-zinc-300"}`}>
                                                {meetingData.type === "Offline" && <Check className="h-3 w-3 text-white" />}
                                            </div>
                                            Offline
                                        </label>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Deskripsi</label>
                                    <textarea
                                        value={meetingData.description}
                                        onChange={(e) => setMeetingData({ ...meetingData, description: e.target.value })}
                                        placeholder="Masukkan deskripsi meeting..."
                                        className="w-full h-24 px-4 py-3 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 placeholder:font-medium placeholder:text-zinc-400 resize-none"
                                    />
                                </div>
                            </div>

                            {/* Column 2 */}
                            <div className="space-y-6 flex flex-col h-full">
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Agenda</label>
                                    <textarea
                                        value={meetingData.agenda}
                                        onChange={(e) => setMeetingData({ ...meetingData, agenda: e.target.value })}
                                        placeholder="Masukkan agenda meeting..."
                                        className="w-full h-24 px-4 py-3 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 placeholder:font-medium placeholder:text-zinc-400 resize-none"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Catatan</label>
                                    <textarea
                                        value={meetingData.notes}
                                        onChange={(e) => setMeetingData({ ...meetingData, notes: e.target.value })}
                                        placeholder="Masukkan catatan meeting..."
                                        className="w-full h-24 px-4 py-3 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 placeholder:font-medium placeholder:text-zinc-400 resize-none"
                                    />
                                </div>
                                <div className="space-y-4 grow">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Peserta</label>
                                    <div className="space-y-3">
                                        {participants.map((p, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 bg-white border border-zinc-200 rounded-lg">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-black bg-baznas-green/10 text-baznas-green">
                                                        {p.initials}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-sm text-zinc-800 leading-none mt-0.5">{p.name}</span>
                                                        {p.division && <span className="text-[10px] font-medium text-zinc-500">{p.division}</span>}
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveParticipant(p.id)}
                                                    className="h-5 w-5 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </div>
                                        ))}
                                        {participants.length === 0 && (
                                            <div className="p-4 border border-zinc-200 bg-zinc-50 rounded-lg text-center text-sm font-medium text-zinc-500">
                                                Belum ada peserta yang ditambahkan.
                                            </div>
                                        )}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="w-full h-11 rounded-lg border-dashed border-2 border-baznas-green/50 text-baznas-green hover:bg-baznas-green/5 hover:border-baznas-green font-bold flex gap-2 mt-2"
                                            onClick={() => setIsAddParticipantOpen(true)}
                                        >
                                            <UserPlus className="h-4 w-4" /> Tambah Peserta
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-2 flex justify-end">
                            <Button type="submit" disabled={saving} className="px-8 h-11 rounded-lg bg-baznas-green hover:bg-baznas-green/90 text-white font-bold gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                {saving ? "Menyimpan..." : "Buat Meeting"}
                            </Button>
                        </div>
                    </form>
                </Card>
            </motion.div>

            {/* Add Participant Modal */}
            <Modal
                isOpen={isAddParticipantOpen}
                onClose={() => setIsAddParticipantOpen(false)}
                title="Tambah Peserta"
            >
                <div className="space-y-6 pt-4 p-2">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-zinc-800">Nama Peserta</label>
                        <input
                            type="text"
                            placeholder="Masukkan nama peserta..."
                            value={newParticipant.name}
                            onChange={(e) => setNewParticipant({ ...newParticipant, name: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-medium placeholder:font-normal placeholder:text-zinc-400 text-zinc-700"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-zinc-800">Divisi / Jabatan</label>
                        <input
                            type="text"
                            placeholder="Masukkan divisi..."
                            value={newParticipant.division}
                            onChange={(e) => setNewParticipant({ ...newParticipant, division: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-medium placeholder:font-normal placeholder:text-zinc-400 text-zinc-700"
                        />
                    </div>

                    <div className="pt-2 flex justify-end gap-4">
                        <Button
                            variant="outline"
                            onClick={() => setIsAddParticipantOpen(false)}
                            className="rounded-lg px-8 border-zinc-200 text-zinc-700 font-bold h-11"
                        >
                            Batal
                        </Button>
                        <Button
                            onClick={handleAddParticipant}
                            className="gap-2 rounded-lg px-8 bg-baznas-green hover:bg-baznas-green/90 text-white font-bold h-11"
                        >
                            Simpan
                        </Button>
                    </div>
                </div>
            </Modal>
        </motion.div>
    );
}