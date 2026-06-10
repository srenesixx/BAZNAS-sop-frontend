"use client";

import React, { useState, useEffect } from "react";
import { motion, Variants } from "framer-motion";
import { ArrowLeft, UserPlus, X, ChevronDown, Check, AlertTriangle, Upload, Save, Loader2, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import { hasPermission } from "@/types";

type Participant = {
    id: number;
    initials: string;
    name: string;
    division: string;
};

export default function MeetingUpdateView() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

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
        status: "",
        sop_request_id: "" as string | number,
        sop_title: "",
        minutes_url: "",
    });

    const [sopRequests, setSopRequests] = useState<{ id: number; title: string }[]>([]);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [isAddParticipantOpen, setIsAddParticipantOpen] = useState(false);
    const [newParticipant, setNewParticipant] = useState({ name: "", division: "" });
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasAccess, setHasAccess] = useState(true);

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

        if (!hasPermission(roleList, 'Meeting', 'U')) {
            setHasAccess(false);
        }

        const fetchMeeting = async () => {
            try {
                setLoading(true);
                const response = await api.get(`/meeting/detail/${id}`);
                const data = response.data?.data;

                if (data) {
                    // split "10:00 - 12:00 WIB" mapping logic
                    let timeStart = "10:00";
                    let timeEnd = "12:00";
                    if (data.time && data.time.includes('-')) {
                        const parts = data.time.replace('WIB', '').split('-');
                        if (parts.length >= 2) {
                            timeStart = parts[0].trim();
                            timeEnd = parts[1].trim();
                        }
                    }

                    const rawDate = data.meeting_date || (data as any).meetingDate;
                    const formattedDate = rawDate ? new Date(rawDate).toISOString().split('T')[0] : "";

                    setMeetingData({
                        title: data.title || (data as any).subject || (data as any).title || "",
                        description: data.description || "",
                        agenda: data.agenda || "",
                        notes: data.notes || "",
                        meeting_date: formattedDate,
                        time: timeStart,
                        endTime: timeEnd,
                        location: data.location || (data as any).meetingLocation || "",
                        type: (data.type === "Offline" || (data as any).meetingType === "Offline" ? "Offline" : "Online"),
                        status: data.status,
                        sop_request_id: data.sop_request_id || (data as any).sopRequestId || "",
                        sop_title: data.sop_title || "",
                        minutes_url: data.minutes_url || data.minutesUrl || "",
                    });

                    if (data.participants && Array.isArray(data.participants)) {
                        setParticipants(data.participants.map((p: any, idx: number) => ({
                            id: p.id || idx,
                            initials: (p.full_name || p.guest_name || "U").substring(0, 2).toUpperCase(),
                            name: p.full_name || p.guest_name || "Peserta",
                            division: p.division || p.role || ""
                        })));
                    }
                }
            } catch (error: any) {
                const err = error as { response?: { data?: { message?: string } }; message?: string };
                setError(err.response?.data?.message || err.message || "Gagal memuat detail meeting");
            } finally {
                setLoading(false);
            }
        };

        if (id && hasAccess) {
            fetchMeeting();
            fetchSubmittedSops();
        }
        else if (!hasAccess) setLoading(false);
    }, [id, hasAccess]);

    const fetchSubmittedSops = async () => {
        try {
            const response = await api.get('/pengajuan?status=submitted');
            if (response.data && response.data.data) {
                setSopRequests(response.data.data.items || response.data.data);
            }
        } catch (err: any) {

        }
    };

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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            if (file.size > 10 * 1024 * 1024) {
                alert("Ukuran file maksimal 10MB");
                return;
            }
            setSelectedFile(file);
        }
    };

    const handleUploadDocument = async () => {
        if (!selectedFile) return;
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', selectedFile);
            
            const uploadRes = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const fileUrl = uploadRes.data?.data?.fileUrl || uploadRes.data?.data?.url;
            
            if (fileUrl) {
                await api.patch(`/meeting/upload/${id}`, { minutesUrl: fileUrl });
                setMeetingData({ ...meetingData, minutes_url: fileUrl });
                setIsUploadOpen(false);
                setSelectedFile(null);
                alert("Dokumen berhasil diunggah");
            }
        } catch (error: any) {
            alert("Gagal mengunggah dokumen: " + (error.response?.data?.message || error.message));
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteDocument = async () => {
        try {
            await api.patch(`/meeting/upload/${id}`, { minutesUrl: "" });
            setMeetingData({ ...meetingData, minutes_url: "" });
            setIsDeleteModalOpen(false);
            alert("Dokumen berhasil dihapus");
        } catch (error: any) {
            alert("Gagal menghapus dokumen");
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);

        try {
            const payload = {
                title: meetingData.title,
                description: meetingData.description || meetingData.title,
                meetingDate: meetingData.meeting_date,
                time: `${meetingData.time} - ${meetingData.endTime} WIB`,
                location: meetingData.location,
                type: meetingData.type,
                agenda: meetingData.agenda,
                notes: meetingData.notes,
                status: meetingData.status || "scheduled",
                sopRequestId: meetingData.sop_request_id || null,
                participants: participants.map(p => ({
                    userId: null, // Since the form currently handles them as "New" entries
                    guest_name: p.name,
                    role: p.division || "peserta"
                }))
            };

            await api.patch(`/meeting/update/${id}`, payload);
            router.push("/meeting");
        } catch (error: any) {
            const err = error as { response?: { data?: { message?: string } }; message?: string };
            setError(err.response?.data?.message || err.message || "Terjadi kesalahan saat mengupdate meeting");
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
                <p className="text-zinc-500 mt-2">Anda tidak memiliki izin mengupdate meeting ini.</p>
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

    if (error && !meetingData.title) {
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
                <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Update Jadwal Meeting</h1>
            </div>

            <motion.div variants={itemVariants}>
                <Card className="p-6 md:p-8 shadow-sm border border-zinc-200">
                    <form onSubmit={handleUpdate}>
                        {error && (
                            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-3">
                                <AlertCircle className="h-5 w-5 shrink-0" />
                                <p className="font-bold text-sm">{error}</p>
                            </div>
                        )}
                        <div className="flex justify-between items-center mb-6">
                            <Badge variant="neutral" className="px-3 py-1 bg-zinc-100 text-zinc-500 font-bold border-zinc-200">ID: {id}</Badge>
                        </div>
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

                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">SOP Terkait (Opsional)</label>
                                    <div className="relative">
                                        <select
                                            value={meetingData.sop_request_id}
                                            onChange={(e) => {
                                                const selectedId = e.target.value;
                                                const selectedSop = sopRequests.find(s => String(s.id) === String(selectedId));
                                                setMeetingData({ 
                                                    ...meetingData, 
                                                    sop_request_id: selectedId,
                                                    sop_title: selectedSop ? selectedSop.title : ""
                                                });
                                            }}
                                            className="w-full h-11 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 appearance-none cursor-pointer"
                                        >
                                            <option value="">Pilih SOP...</option>
                                            {sopRequests.map((sop) => (
                                                <option key={sop.id} value={sop.id}>
                                                    {sop.title}
                                                </option>
                                            ))}
                                        </select>
                                        {meetingData.sop_title && meetingData.sop_request_id && (
                                            <Link href={`/permohonan/${meetingData.sop_request_id}`} className="text-baznas-green hover:underline text-sm font-medium mt-2 block">
                                                Lihat Detail SOP: {meetingData.sop_title}
                                            </Link>
                                        )}
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                                    </div>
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
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="w-full h-11 rounded-lg border-dashed border-2 border-baznas-green/50 text-baznas-green hover:bg-baznas-green/5 hover:border-baznas-green font-bold flex gap-2"
                                            onClick={() => setIsAddParticipantOpen(true)}
                                        >
                                            <UserPlus className="h-4 w-4" /> Tambah Peserta
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="border border-zinc-200 rounded-lg overflow-hidden mt-8 mb-8">
                            <div className="bg-zinc-50 border-b border-zinc-200 p-4 font-bold text-zinc-700 flex justify-between items-center">
                                Dokumen
                                <Button type="button" size="sm" onClick={() => setIsUploadOpen(true)} className="bg-baznas-green hover:bg-baznas-green/90 text-white h-8 text-xs font-bold gap-1 rounded-lg">
                                    <Upload className="h-3 w-3" /> Upload
                                </Button>
                            </div>
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-zinc-200">
                                        <th className="px-6 py-3 text-xs font-bold text-zinc-600">No</th>
                                        <th className="px-6 py-3 text-xs font-bold text-zinc-600">ID</th>
                                        <th className="px-6 py-3 text-xs font-bold text-zinc-600">Judul</th>
                                        <th className="px-6 py-3 text-xs font-bold text-zinc-600 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {meetingData.minutes_url ? (
                                        <tr className="border-b border-zinc-200">
                                            <td className="px-6 py-4 text-sm text-zinc-800">1</td>
                                            <td className="px-6 py-4 text-sm text-zinc-800 font-medium">DOC-{id}</td>
                                            <td className="px-6 py-4 text-sm text-zinc-800">
                                                <a 
                                                    href={meetingData.minutes_url.startsWith('http') ? meetingData.minutes_url : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/v1'}${meetingData.minutes_url.startsWith('/') ? '' : '/'}${meetingData.minutes_url}`} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer" 
                                                    className="text-baznas-green hover:underline font-bold"
                                                >
                                                    Lihat Dokumen
                                                </a>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                    onClick={() => setIsDeleteModalOpen(true)}
                                                >
                                                    Hapus
                                                </Button>
                                            </td>
                                        </tr>
                                    ) : (
                                        <tr className="border-b border-zinc-200">
                                            <td colSpan={4} className="px-6 py-6 text-sm font-medium text-zinc-500 text-center italic">
                                                Belum ada dokumen yang diunggah.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="pt-2 flex justify-end">
                            <Button type="submit" disabled={saving} className="px-8 h-11 rounded-lg bg-baznas-green hover:bg-baznas-green/90 text-white font-bold gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                {saving ? "Menyimpan..." : "Update"}
                            </Button>
                        </div>
                    </form>
                </Card>
            </motion.div>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Hapus Dokumen"
            >
                <div className="flex flex-col items-center justify-center p-6 space-y-6 text-center">
                    <div className="h-16 w-16 bg-red-100 flex items-center justify-center rounded-full text-red-500 mb-2">
                        <AlertTriangle className="h-8 w-8" />
                    </div>
                    <div>
                        <h3 className="text-zinc-800 font-medium text-lg mb-2">Apakah anda yakin akan menghapus dokumen ini?</h3>
                        <p className="text-sm font-medium text-zinc-500">Tindakan ini tidak dapat dibatalkan.</p>
                    </div>
                    <div className="flex gap-3 pt-4 w-full justify-center">
                        <Button
                            variant="outline"
                            className="px-8 rounded-lg border-zinc-200 font-bold h-11"
                            onClick={() => setIsDeleteModalOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            className="px-8 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold h-11"
                            onClick={handleDeleteDocument}
                        >
                            Ya, Hapus
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Upload Dokumen Modal */}
            <Modal
                isOpen={isUploadOpen}
                onClose={() => { setIsUploadOpen(false); setSelectedFile(null); }}
                title="Upload Dokumen"
            >
                <div className="space-y-6 p-2">
                    <label className="border-2 border-dashed border-zinc-300 rounded-lg p-8 flex flex-col items-center justify-center gap-3 bg-white hover:bg-zinc-50 transition-colors cursor-pointer group">
                        <input type="file" className="hidden" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={handleFileChange} />
                        <div className="h-12 w-12 rounded-full bg-green-50 flex items-center justify-center text-baznas-green group-hover:scale-110 transition-transform duration-300">
                            <Upload className="h-5 w-5" />
                        </div>
                        <div className="text-center">
                            {selectedFile ? (
                                <p className="font-bold text-baznas-green text-sm">{selectedFile.name}</p>
                            ) : (
                                <>
                                    <p className="font-bold text-zinc-800 text-sm">Klik untuk upload atau drag and drop</p>
                                    <p className="text-xs text-zinc-400 font-medium mt-1">PDF, DOCX, atau JPG (Maks. 10MB)</p>
                                </>
                            )}
                        </div>
                    </label>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex gap-3 text-yellow-800">
                        <AlertTriangle className="h-5 w-5 shrink-0 text-yellow-600 mt-0.5" />
                        <p className="text-sm font-medium">
                            Pastikan dokumen yang diunggah memuat notulensi rapat dan ditandatangani oleh pihak terkait jika diperlukan.
                        </p>
                    </div>

                    <div className="pt-2 flex justify-center gap-4">
                        <Button
                            variant="outline"
                            onClick={() => { setIsUploadOpen(false); setSelectedFile(null); }}
                            className="rounded-lg px-10 border-zinc-200 text-zinc-700 font-bold h-11"
                        >
                            Batal
                        </Button>
                        <Button
                            onClick={handleUploadDocument}
                            disabled={!selectedFile || uploading}
                            className="gap-2 rounded-lg px-10 bg-baznas-green hover:bg-baznas-green/90 text-white font-bold h-11 disabled:opacity-50"
                        >
                            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                            {uploading ? "Mengunggah..." : "Simpan Dokumen"}
                        </Button>
                    </div>
                </div>
            </Modal>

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
