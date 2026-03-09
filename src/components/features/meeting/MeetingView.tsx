"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import api from "@/lib/api";
import { hasPermission } from "@/types";
import {
  Calendar,
  Clock,
  Plus,
  Search,
  Video,
  MapPin,
  CheckCircle2,
  Users,
  Eye,
  Edit3,
  Trash2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  X,
  Save,
  Loader2,
  AlertCircle,
  ChevronDown,
  Check,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import Link from "next/link";

const MEETING_STATS = [
  { label: "Total Meeting", value: "12", icon: Calendar, color: "text-baznas-green", bg: "bg-baznas-green-20" },
  { label: "Mendatang", value: "05", icon: Clock, color: "text-baznas-yellow", bg: "bg-baznas-yellow-20" },
  { label: "Selesai", value: "07", icon: CheckCircle2, color: "text-sky-600", bg: "bg-sky-50" },
];

const MEETINGS = [
  {
    id: "M-101",
    subject: "Finalisasi SOP Penyaluran Ramadhan",
    date: "26 Feb 2026",
    time: "09:00 - 11:00 WIB",
    type: "Offline",
    location: "Ruang Rapat Utama",
    status: "warning",
    statusLabel: "Mendatang",
    participants: 8,
  },
  {
    id: "M-102",
    subject: "Koordinasi Tim IT - Dashboard",
    date: "27 Feb 2026",
    time: "14:00 - 15:30 WIB",
    type: "Online",
    location: "Zoom Meeting",
    status: "warning",
    statusLabel: "Mendatang",
    participants: 12,
  },
  {
    id: "M-103",
    subject: "Review Mingguan Divisi Amil",
    date: "24 Feb 2026",
    time: "10:00 - 12:00 WIB",
    type: "Offline",
    location: "Ruang C-2",
    status: "success",
    statusLabel: "Selesai",
    participants: 5,
  },
  {
    id: "M-104",
    subject: "Pembahasan SOP Kematian",
    date: "28 Feb 2026",
    time: "08:30 - 10:00 WIB",
    type: "Online",
    location: "Google Meet",
    status: "warning",
    statusLabel: "Mendatang",
    participants: 10,
  },
  {
    id: "M-105",
    subject: "Evaluasi Pendistribusian Zakat",
    date: "23 Feb 2026",
    time: "13:00 - 15:00 WIB",
    type: "Offline",
    location: "Ruang Rapat Kecil",
    status: "success",
    statusLabel: "Selesai",
    participants: 6,
  },
  {
    id: "M-106",
    subject: "Rapat Pleno Bulanan",
    date: "01 Mar 2026",
    time: "09:00 - 12:00 WIB",
    type: "Offline",
    location: "Aula Baznas",
    status: "warning",
    statusLabel: "Mendatang",
    participants: 25,
  },
  {
    id: "M-107",
    subject: "Briefing Campaign Ramadhan",
    date: "02 Mar 2026",
    time: "10:30 - 11:30 WIB",
    type: "Online",
    location: "Zoom Meeting",
    status: "warning",
    statusLabel: "Mendatang",
    participants: 15,
  }
];

export default function MeetingView() {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);

  // Form Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddParticipantOpen, setIsAddParticipantOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  type MeetingItem = {
    id: string;
    subject: string;
    date: string;
    time: string;
    type: string;
    location: string;
    status: "error" | "success" | "warning" | "info" | "neutral" | "terlaksana" | "terjadwal" | "dibatalkan" | "diproses" | undefined;
    statusLabel: string;
    participants: number;
  };

  const [meetingData, setMeetingData] = useState({
    title: "",
    meeting_date: "",
    time: "",
    endTime: "",
    location: "",
    type: "Online" as "Online" | "Offline",
    sop_request_id: "" as string | number,
  });

  const [sopRequests, setSopRequests] = useState<{ id: number; title: string }[]>([]);

  type Participant = {
    id: number;
    initials: string;
    name: string;
    division: string;
  };
  const [newParticipant, setNewParticipant] = useState({ name: "", division: "" });
  const [participants, setParticipants] = useState<Participant[]>([]);

  // API State
  const [meetingsList, setMeetingsList] = useState<MeetingItem[]>([]);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [hasAccess, setHasAccess] = useState(true);
  const [canUpdate, setCanUpdate] = useState(false);
  const [canDelete, setCanDelete] = useState(false);

  useEffect(() => {
    // 1. Check Role from Local Storage
    const localUserStr = sessionStorage.getItem('user');
    if (!localUserStr) {
      setHasAccess(false);
      return;
    }

    let rolesArray: string[] = [];
    try {
      const localUser = JSON.parse(localUserStr);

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

      const roleList = rolesArray.map(r => r.toLowerCase().trim()).filter(Boolean);
      setUserRoles(roleList);

      if (!hasPermission(roleList, 'Meeting', 'R')) {
        setHasAccess(false);
      }
      setCanUpdate(hasPermission(roleList, 'Meeting', 'U'));
      setCanDelete(hasPermission(roleList, 'Meeting', 'D'));
    } catch (e) {
      setHasAccess(false);
    }

    // 2. Fetch Meetings
    fetchMeetings();
    fetchSubmittedSops();
  }, []);

  const fetchSubmittedSops = async () => {
    try {
      const response = await api.get('/pengajuan?status=submitted');
      if (response.data && response.data.data) {
        setSopRequests(response.data.data.items || response.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch submitted SOPs", err);
    }
  };

  const fetchMeetings = async () => {
    try {
      const response = await api.get('/meeting');
      const dataList = response.data?.data?.list || response.data?.data || [];

      const formatted = dataList.map((m: {
        id?: string;
        meeting_id?: string;
        title?: string;
        subject?: string;
        meeting_date?: string;
        time?: string;
        type?: string;
        location?: string;
        status?: string;
        participants_count?: number;
        participants?: number;
      }) => ({
        id: m.id || m.meeting_id || `M-${Math.floor(Math.random() * 1000)}`,
        subject: m.title || m.subject || "Tanpa Judul",
        date: m.meeting_date ? new Date(m.meeting_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : "Tanggal Belum Ditentukan",
        time: m.time || "Waktu Belum Ditentukan",
        type: m.type || "Offline",
        location: m.location || "Lokasi Belum Ditentukan",
        status: m.status === 'done' ? "success" : "warning",
        statusLabel: m.status === 'done' ? "Selesai" : "Mendatang",
        participants: m.participants_count || m.participants || 0,
      }));

      setMeetingsList(formatted);
    } catch (err) {
      console.error("Gagal load meeting", err);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!meetingData.title || !meetingData.meeting_date || !meetingData.time || !meetingData.endTime) {
      setError("Mohon lengkapi semua isian wajib (Judul, Tanggal, dan rentang Waktu).");
      setLoading(false);
      return;
    }

    try {
      const localUserStr = sessionStorage.getItem('user');
      const localUser = localUserStr ? JSON.parse(localUserStr) : null;

      const payload = {
        title: meetingData.title,
        description: meetingData.title,
        meetingDate: meetingData.meeting_date,
        time: `${meetingData.time} - ${meetingData.endTime} WIB`,
        location: meetingData.location || (meetingData.type === "Online" ? "Link Meeting" : "Ruang Rapat"),
        type: meetingData.type,
        status: "scheduled",
        organizerId: localUser?.id || localUser?.user_id || 1,
        sopRequestId: meetingData.sop_request_id || null,
        participants: participants.map(p => ({
          user_id: null,
          guest_name: p.name,
          guest_email: null,
          role: "peserta"
        }))
      };

      await api.post('/meeting/buat', payload);

      // Reset Form & Refetch Display
      setMeetingData({
        title: "", meeting_date: "", time: "", endTime: "", location: "", type: "Online", sop_request_id: ""
      });
      setParticipants([]);
      setIsAddModalOpen(false);
      fetchMeetings();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      setError(err.response?.data?.message || err.message || "Terjadi kesalahan saat menyimpan jadwal meeting");
    } finally {
      setLoading(false);
    }
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const isStafSisdur = userRoles.includes('staf_sisdur');

  // 1. Filtering
  const filteredMeetings = meetingsList.filter(meeting => {
    const matchesSearch = meeting.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      meeting.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || meeting.type === typeFilter;
    const matchesStatus = statusFilter === "all" || meeting.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  // 2. Sorting
  const sortedMeetings = [...filteredMeetings].sort((a, b) => {
    if (sortOrder === "newest") return b.id.localeCompare(a.id);
    if (sortOrder === "oldest") return a.id.localeCompare(b.id);
    return 0;
  });

  // 3. Pagination Logic
  const totalItems = sortedMeetings.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMeetings = sortedMeetings.slice(startIndex, startIndex + itemsPerPage);

  const typeOptions = [
    { value: "all", label: "Semua Tipe" },
    { value: "Online", label: "Online" },
    { value: "Offline", label: "Offline" },
  ];

  const statusOptions = [
    { value: "all", label: "Semua Status" },
    { value: "warning", label: "Mendatang" },
    { value: "success", label: "Selesai" },
  ];

  const sortOptions = [
    { value: "newest", label: "Terbaru" },
    { value: "oldest", label: "Terlama" },
  ];

  if (!hasAccess) {
    return (
      <div className="max-w-5xl mx-auto py-20 text-center">
        <h2 className="text-2xl font-bold text-red-600">Akses Ditolak</h2>
        <p className="text-zinc-500 mt-2">Anda tidak memiliki izin melihat data meeting.</p>
        <Link href="/dashboard">
          <Button variant="outline" className="mt-4">Kembali</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-zinc-900 tracking-tight">
            Manajemen Pertemuan
          </h1>
          <p className="text-sm font-medium text-zinc-500 max-w-xl leading-relaxed">
            Kelola agenda jadwal kegiatan rapat pembahasan Standard Operating
            Procedure lintas unit.
          </p>
        </div>

        {hasPermission(userRoles, 'Meeting', 'C') && (
          <Button
            className="w-full md:w-auto gap-2 bg-baznas-yellow hover:bg-baznas-yellow/90 text-white shadow-lg shadow-baznas-yellow/20 font-bold h-11 px-6 rounded-xl"
            onClick={() => setIsAddModalOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Atur Jadwal Baru
          </Button>
        )}
      </div>

      {/* Meeting Cards Grid */}
      <div className="grid grid-cols-1 gap-4">
        {paginatedMeetings.map((meeting) => (
          <motion.div
            key={meeting.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full"
          >
            <Card className="group relative overflow-hidden bg-white hover:shadow-2xl hover:shadow-zinc-200/50 transition-all duration-500 border-none rounded-2xl p-0">
              {/* Status Indicator Bar */}
              <div className={`absolute left-0 top-0 bottom-0 w-1.5 transition-all duration-500 group-hover:w-2 ${
                meeting.status === 'success' ? 'bg-baznas-green' : 'bg-baznas-yellow'
              }`} />
              
              <div className="flex flex-col lg:flex-row items-stretch min-h-[140px]">
                {/* Date Section - Left Side */}
                <div className="flex flex-row lg:flex-col items-center justify-center gap-4 lg:gap-2 px-8 py-6 lg:py-0 bg-zinc-50/50 lg:w-32 border-b lg:border-b-0 lg:border-r border-zinc-100/80">
                  <span className="text-xs font-black text-zinc-400 uppercase tracking-[0.2em]">{meeting.date.split(' ')[1]}</span>
                  <span className="text-4xl font-black text-zinc-900 tracking-tighter leading-none">{meeting.date.split(' ')[0]}</span>
                  <span className="text-[10px] font-black text-zinc-400 tracking-widest">{meeting.date.split(' ')[2]}</span>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 p-6 lg:p-8 flex flex-col justify-between space-y-4">
                  {/* Top: Just Title */}
                  <h3 className="text-xl font-black text-zinc-800 tracking-tight group-hover:text-baznas-green transition-colors duration-300 leading-tight">
                    {meeting.subject}
                  </h3>

                  {/* Bottom: All Metadata and Actions in one row */}
                  <div className="flex flex-wrap items-center justify-between gap-6 pt-4 border-t border-zinc-50">
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                      {/* ID & Status */}
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-0.5 rounded-md bg-zinc-100 text-[20px] font-black text-zinc-500 uppercase tracking-widest border border-zinc-200/50">
                          {meeting.id}
                        </span>
                        <Badge 
                          variant={meeting.status} 
                          className={`h-6 px-3 text-[11px] font-bold tracking-wider rounded-full border-none ${
                            meeting.status === 'success' 
                              ? 'bg-baznas-green/10 text-baznas-green' 
                              : 'bg-baznas-yellow/10 text-baznas-yellow-dark'
                          }`}
                        >
                          {meeting.statusLabel}
                        </Badge>
                      </div>

                      {/* Details Group */}
                      <div className="flex items-center gap-10">
                        <div className="flex items-center gap-3 group/info">
                          <div className="h-10 w-10 rounded-xl bg-orange-50 flex items-center justify-center transition-colors group-hover/info:bg-orange-100">
                            <Clock className="h-5 w-5 text-orange-500" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[11px] font-black text-zinc-400 uppercase tracking-widest leading-none">WAKTU</span>
                            <span className="text-sm font-bold text-zinc-700 mt-1.5">{meeting.time}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 group/info">
                          <div className="h-10 w-10 rounded-xl bg-sky-50 flex items-center justify-center transition-colors group-hover/info:bg-sky-100">
                            {meeting.type === 'Online' ? <Video className="h-5 w-5 text-sky-500" /> : <MapPin className="h-5 w-5 text-sky-500" />}
                          </div>
                          <div className="flex flex-col max-w-[180px]">
                            <span className="text-[11px] font-black text-zinc-400 uppercase tracking-widest leading-none">{meeting.type.toUpperCase()}</span>
                            <span className="text-sm font-bold text-zinc-700 mt-1.5 truncate" title={meeting.location}>{meeting.location}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 group/info">
                          <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center transition-colors group-hover/info:bg-purple-100">
                            <Users className="h-5 w-5 text-purple-500" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[11px] font-black text-zinc-400 uppercase tracking-widest leading-none">PARTISIPAN</span>
                            <span className="text-sm font-bold text-zinc-700 mt-1.5">{meeting.participants} Orang</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions Inline */}
                    <div className="flex items-center gap-2 lg:pl-8 lg:border-l border-zinc-100">
                      <Link href={`/meeting/${meeting.id}`}>
                        <Button variant="ghost" size="sm" className="h-11 w-11 p-0 rounded-xl hover:bg-white hover:text-baznas-green hover:shadow-lg hover:shadow-zinc-200 transition-all duration-300 text-zinc-400 bg-transparent border border-transparent hover:border-zinc-100">
                          <Eye className="h-4 w-4 text-zinc-500" />
                          {/* <span className="text-xs text-zinc-500 font-bold">Detail</span> */}
                        </Button>
                      </Link>
                      {canUpdate && (
                        <Link href={`/meeting/update/${meeting.id}`}>
                          <Button variant="ghost" size="sm" className="h-11 w-11 p-0 rounded-xl hover:bg-white hover:text-baznas-green hover:shadow-lg hover:shadow-zinc-200 transition-all duration-300 text-zinc-400 bg-transparent border border-transparent hover:border-zinc-100">
                            <Edit3 className="h-5 w-5" />
                          </Button>
                        </Link>
                      )}
                      {canDelete && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-11 w-11 p-0 rounded-xl hover:bg-red-50 hover:text-red-500 hover:shadow-lg hover:shadow-red-200/50 transition-all duration-300 text-zinc-400 bg-transparent border border-transparent hover:border-red-100 group/del"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMeetingId(meeting.id);
                            setIsDeleteModalOpen(true);
                          }}
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
        {paginatedMeetings.length === 0 && (
          <div className="text-center py-10 bg-white border border-zinc-100 rounded-xl">
            <p className="text-zinc-500 font-medium">Belum ada agenda meeting.</p>
          </div>
        )}
      </div>

      {/* Footer Pagination */}
      < div className="p-6 bg-white border-t border-zinc-100 flex flex-col md:flex-row items-center justify-between gap-6" >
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
                  ? 'bg-baznas-yellow text-zinc-900 shadow-lg shadow-baznas-yellow/20 scale-110'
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
      </div >

      {/* Delete Confirmation Modal */}
      < Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Agenda Meeting"
      >
        <div className="flex flex-col items-center justify-center p-6 space-y-6 text-center">
          <div className="h-16 w-16 bg-red-100 flex items-center justify-center rounded-full text-red-500 mb-2">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-zinc-800 font-medium text-lg mb-2">Apakah anda yakin akan menghapus agenda ini?</h3>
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
              className="px-8 rounded-lg bg-baznas-green hover:bg-baznas-green/90 text-white font-bold h-11"
              onClick={async () => {
                if (selectedMeetingId) {
                  try {
                    await api.delete(`/meeting/hapus/${selectedMeetingId}`);
                    setMeetingsList(prev => prev.filter(m => m.id !== selectedMeetingId));
                    setIsDeleteModalOpen(false);
                  } catch (err) {
                    alert("Gagal menghapus meeting.");
                  }
                }
              }}
            >
              Ya
            </Button>
          </div>
        </div>
      </Modal >

      {/* Add/Create Meeting Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Form Penjadwalan Meeting"
        maxWidth="md:max-w-4xl max-w-[95vw]"
      >
        <div className="p-2 md:p-6 max-h-[85vh] overflow-y-auto w-full">
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-x-12" onSubmit={handleSubmit}>
            {error && (
              <div className="col-span-1 md:col-span-2 p-4 bg-red-50 text-red-600 rounded-xl flex flex-row items-center gap-3">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <p className="font-bold text-sm">{error}</p>
              </div>
            )}

            {/* Column 1 */}
            <div className="space-y-6 flex flex-col justify-between w-full">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Tanggal</label>
                <input
                  type="date"
                  required
                  value={meetingData.meeting_date}
                  onChange={(e) => setMeetingData({ ...meetingData, meeting_date: e.target.value })}
                  className="w-full h-11 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 cursor-pointer"
                />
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
                  value={meetingData.location}
                  onChange={(e) => setMeetingData({ ...meetingData, location: e.target.value })}
                  placeholder={meetingData.type === "Online" ? "Contoh: Zoom Meeting Link" : "Contoh: Ruang Rapat Lt.2"}
                  className="w-full h-11 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 placeholder:font-medium placeholder:text-zinc-400"
                />
              </div>

              <div className="space-y-3 pt-2">
                <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Jenis</label>
                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-sm text-zinc-700 group" onClick={() => setMeetingData({ ...meetingData, type: "Online" })}>
                    <div className={`h-5 w-5 rounded-full flex items-center justify-center ${meetingData.type === "Online" ? "bg-baznas-green" : "border-2 border-zinc-200 bg-white group-hover:border-zinc-300"}`}>
                      {meetingData.type === "Online" && <Check className="h-3 w-3 text-white" />}
                    </div>
                    Online
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-sm text-zinc-700 group" onClick={() => setMeetingData({ ...meetingData, type: "Offline" })}>
                    <div className={`h-5 w-5 rounded-full flex items-center justify-center ${meetingData.type === "Offline" ? "bg-baznas-green" : "border-2 border-zinc-200 bg-white group-hover:border-zinc-300"}`}>
                      {meetingData.type === "Offline" && <Check className="h-3 w-3 text-white" />}
                    </div>
                    Offline
                  </label>
                </div>
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-6 flex flex-col h-full w-full">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">SOP Terkait (Opsional)</label>
                <div className="relative">
                  <select
                    value={meetingData.sop_request_id}
                    onChange={(e) => setMeetingData({ ...meetingData, sop_request_id: e.target.value })}
                    className="w-full h-11 px-4 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-semibold text-zinc-700 appearance-none cursor-pointer"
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

              <div className="space-y-4 grow">
                <label className="text-[11px] font-black text-zinc-800 uppercase tracking-widest leading-none mb-1">Peserta</label>
                <div className="space-y-3">
                  {participants.map((p, i) => (
                    <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-white border border-zinc-200 rounded-lg gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-black bg-baznas-green/10 text-baznas-green shrink-0">
                          {p.initials}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                          <span className="font-bold text-sm text-zinc-800 leading-none mt-0.5 truncate">{p.name}</span>
                          {p.division && <span className="text-[10px] font-medium text-zinc-500 truncate">{p.division}</span>}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveParticipant(p.id)}
                        className="h-7 w-7 sm:h-5 sm:w-5 bg-red-50 sm:bg-red-500 rounded-lg sm:rounded-full flex items-center justify-center text-red-500 sm:text-white hover:bg-red-100 sm:hover:bg-red-600 transition-colors shrink-0 outline-none self-end sm:self-auto"
                      >
                        <X className="h-4 w-4 sm:h-3 sm:w-3" />
                      </button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11 rounded-lg border-dashed border-2 border-baznas-green/50 text-baznas-green hover:bg-baznas-green/5 hover:border-baznas-green font-bold flex gap-2 shrink-0"
                    onClick={() => setIsAddParticipantOpen(true)}
                  >
                    <UserPlus className="h-4 w-4" /> Tambah Peserta
                  </Button>
                </div>
              </div>

              <div className="pt-8 flex flex-col sm:flex-row justify-end gap-3 mt-auto">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full sm:w-auto px-8 h-11 border-zinc-200 rounded-lg font-bold"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-8 h-11 rounded-lg bg-baznas-green hover:bg-baznas-green/90 text-white font-bold gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calendar className="h-4 w-4 shrink-0" />}
                  {loading ? "Menyimpan..." : "Agendakan"}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </Modal>

      {/* Add Participant Modal (Nested) */}
      <Modal
        isOpen={isAddParticipantOpen}
        onClose={() => setIsAddParticipantOpen(false)}
        title="Tambah Peserta Meeting"
      >
        <div className="space-y-6 pt-2">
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
              className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-xl outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all text-sm font-medium placeholder:font-normal placeholder:text-zinc-400 text-zinc-700"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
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
              <Save className="h-4 w-4" />
              Simpan
            </Button>
          </div>
        </div>
      </Modal>

    </div >
  );
}
