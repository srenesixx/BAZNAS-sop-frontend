"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Calendar,
  TrendingUp,
  Clock,
  ArrowRight,
  Plus,
  Bell,
  CheckCircle2,
  Users
} from "lucide-react";
import api from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

// Mock data for the dashboard

const RECENT_APPLICATIONS = [
  { id: "SOP-001", title: "Prosedur Pengajuan Dana Zakat", pengaju: "Budi Santoso", date: "2 Jam yang lalu", status: "diproses", statusLabel: "Diproses" },
  { id: "SOP-002", title: "Mekanisme Distribusi Sembako", pengaju: "Siti Aminah", date: "5 Jam yang lalu", status: "success", statusLabel: "Selesai" },
  { id: "SOP-003", title: "Protokol Kunjungan Mustahik", pengaju: "Agus Pratama", date: "Kemarin", status: "warning", statusLabel: "Pending" },
];

const UPCOMING_MEETINGS = [
  { subject: "Review SOP Distribusi", date: "Besok, 09:00 WIB", type: "Internal" },
  { subject: "Koordinasi Divisi IT", date: "24 Jan, 14:00 WIB", type: "Sosialisasi" },
];

export default function DashboardView() {
  const [statsData, setStatsData] = useState({ totalUsers: 0, totalSop: 0, totalMeeting: 0 });
  const [recentSop, setRecentSop] = useState<any[]>([]);
  const [upcomingMeetings, setUpcomingMeetings] = useState<any[]>([]);
  const [userName, setUserName] = useState("Alex Johnson");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const localUserStr = sessionStorage.getItem('user');
    if (localUserStr) {
      try {
        const localUser = JSON.parse(localUserStr);
        if (localUser.name || localUser.username) {
          setUserName(localUser.name || localUser.username);
        }
      } catch (e) { }
    }

    const fetchStats = async () => {
      try {
        const [usersRes, sopRes, meetingRes] = await Promise.all([
          api.get('/user'),
          api.get('/pengajuan'),
          api.get('/meeting')
        ]);

        const sopList = sopRes.data?.data?.list || sopRes.data?.data || [];
        const meetingList = meetingRes.data?.data?.list || meetingRes.data?.data || [];

        setStatsData({
          totalUsers: usersRes.data?.data?.total || usersRes.data?.data?.users?.length || 0,
          totalSop: sopRes.data?.data?.total || sopList.length || 0,
          totalMeeting: meetingRes.data?.data?.total || meetingList.length || 0
        });

        // Format recent SOPs
        const recent = sopList.slice(0, 3).map((s: any) => ({
          id: s.id || `SOP-${Math.floor(Math.random() * 1000)}`,
          title: s.title || s.subject || "Tanpa Judul",
          pengaju: s.submitter?.name || "User",
          date: s.created_at ? new Date(s.created_at).toLocaleDateString() : "Baru saja",
          status: s.status === 'diproses' || s.status === 'pending' ? 'warning' : (s.status === 'approved' ? 'success' : 'diproses'),
          statusLabel: (s.status || "Pending").toUpperCase(),
        }));
        setRecentSop(recent);

        // Format upcoming meetings (e.g. status = scheduled)
        const upcoming = meetingList
          .filter((m: any) => m.status !== 'done')
          .slice(0, 2)
          .map((m: any) => ({
            id: m.id,
            subject: m.title || "Tanpa Judul",
            date: m.meeting_date ? new Date(m.meeting_date).toLocaleDateString() : "TBD",
            type: m.type || "Internal",
          }));
        setUpcomingMeetings(upcoming);

      } catch (error) {
        console.error("Gagal get dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const STATS = [
    { label: "Total Pengguna", value: loading ? "..." : statsData.totalUsers.toString(), icon: Users, trend: "-", color: "text-baznas-green", bg: "bg-baznas-green-20" },
    { label: "Total Permohonan", value: loading ? "..." : statsData.totalSop.toString(), icon: FileText, trend: "-", color: "text-sky-600", bg: "bg-sky-50" },
    { label: "Total Meeting", value: loading ? "..." : statsData.totalMeeting.toString(), icon: Calendar, trend: "-", color: "text-baznas-yellow", bg: "bg-baznas-yellow-20" },
  ];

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
            Dashboard <span className="text-baznas-green">Overview</span>
          </motion.h1>
          <p className="text-zinc-500 font-medium text-lg">
            Selamat datang kembali, <span className="text-zinc-800 font-bold">{userName}</span>. Berikut ringkasan aktivitas Anda.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" className="hidden sm:flex gap-2 rounded-2xl">
            <Bell className="h-4 w-4" />
            Notifikasi
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white font-bold">3</span>
          </Button>
          <Link href="/baru">
            <Button className="gap-2 rounded-2xl px-6 bg-baznas-green hover:bg-baznas-green/90 shadow-lg shadow-baznas-green/20 text-white">
              <Plus className="h-4 w-4" />
              Buat Permohonan
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {STATS.map((stat, i) => (
          <Card key={i} className="relative group">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} transition-transform group-hover:scale-110 duration-300`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-baznas-green bg-baznas-green/10 px-2 py-1 rounded-lg">
                  <TrendingUp className="h-3 w-3" />
                  {stat.trend}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <h3 className="text-3xl font-black text-zinc-900">{stat.value}</h3>
                  <span className="text-xs font-medium text-zinc-400">Total</span>
                </div>
              </div>
            </div>
            {/* Subtle background decoration */}
            <div className={`absolute -right-4 -bottom-4 h-24 w-24 rounded-full ${stat.bg} opacity-5 -z-10 blur-2xl group-hover:opacity-10 transition-opacity`} />
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Section: Recent Applications */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-zinc-900 flex items-center gap-3">
              <FileText className="h-5 w-5 text-baznas-green" />
              Permohonan Terbaru
            </h2>
            <Link href="/permohonan">
              <Button variant="ghost" size="sm" className="text-baznas-green font-bold gap-1">
                Lihat Semua <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <Card className="p-0 overflow-hidden border-zinc-100 shadow-xl shadow-zinc-200/50">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-100">
                    <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest">ID & Judul</th>
                    <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center">Status</th>
                    <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {recentSop.length > 0 ? recentSop.map((app, i) => (
                    <tr key={i} className="hover:bg-zinc-50/50 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs font-bold text-baznas-green">{app.id}</span>
                          <span className="text-[15px] font-black text-zinc-800 tracking-tight">{app.title}</span>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-400 font-medium">
                            <span>{app.pengaju}</span>
                            <span>•</span>
                            <span>{app.date}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <Badge variant={app.status as "diproses" | "success" | "warning"}>{app.statusLabel}</Badge>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <Link href={`/permohonan/detail/${app.id}`}>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg group-hover:bg-white group-hover:shadow-sm">
                            <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-baznas-green transition-colors" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={3} className="px-6 py-5 text-center text-zinc-400 text-sm font-medium">Belum ada permohonan terbaru.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="p-4 bg-zinc-50/50 text-center border-t border-zinc-100">
              <p className="text-[11px] font-bold text-zinc-400">Menampilkan {recentSop.length} dari total {statsData.totalSop} permohonan</p>
            </div>
          </Card>
        </div>

        {/* Sidebar Section: Meetings & Chart */}
        <div className="space-y-8">
          {/* Upcoming Meetings */}
          <div className="space-y-6">
            <h2 className="text-xl font-black text-zinc-900 flex items-center gap-3">
              <Calendar className="h-5 w-5 text-baznas-yellow" />
              Agenda Meeting
            </h2>
            <div className="space-y-4">
              {upcomingMeetings.length > 0 ? upcomingMeetings.map((meeting, i) => (
                <Card key={i} className="p-4 border-l-4 border-l-baznas-yellow hover:translate-x-1 transition-transform">
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[14px] font-black text-zinc-800 leading-tight block pr-2 break-words">{meeting.subject}</span>
                      <Badge variant="warning" className="px-2 py-0.5 text-[9px] shrink-0">{meeting.type}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-400 font-bold">
                      <Clock className="h-3 w-3" />
                      {meeting.date}
                    </div>
                  </div>
                </Card>
              )) : (
                <p className="text-[13px] font-medium text-zinc-400 italic">Belum ada agenda meeting.</p>
              )}
              <Link href="/meeting/buat">
                <Button variant="outline" className="w-full rounded-2xl border-dashed border-2 hover:border-baznas-yellow hover:bg-baznas-yellow/5 py-6 mt-4">
                  <Plus className="h-4 w-4 mr-2" /> Atur Jadwal Baru
                </Button>
              </Link>
            </div>
          </div>

          {/* Activity Mock Chart */}
          <Card className="bg-baznas-green p-6 text-white relative overflow-hidden">
            <div className="relative z-10 flex flex-col gap-6">
              <div>
                <h3 className="font-bold text-lg">Performa Mingguan</h3>
                <p className="text-xs text-white/70 font-medium">Peningkatan penyelesaian SOP</p>
              </div>
              <div className="flex items-end gap-2 h-24">
                {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="flex-1 bg-white/30 rounded-t-sm hover:bg-white/50 transition-colors cursor-pointer"
                  />
                ))}
              </div>
              <div className="flex justify-between text-[10px] font-bold text-white/60">
                <span>Sen</span>
                <span>Sel</span>
                <span>Rab</span>
                <span>Kam</span>
                <span>Jum</span>
                <span>Sab</span>
                <span>Min</span>
              </div>
            </div>
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp className="h-24 w-24" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
