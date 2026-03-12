"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import api from "@/lib/api";
import {
  Users,
  UserPlus,
  Search,
  Mail,
  Shield,
  CheckCircle2,
  Trash2,
  Edit2,
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { hasPermission } from "@/types";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

// Dihapus USER_STATS static karena akan digantikan oleh computed stat

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  statusLabel: string;
  lastActive: string;
  avatar: string;
}

const USERS: User[] = [
  {
    id: "USR-001",
    name: "Ahmad Subarjo",
    email: "ahmad.subarjo@baznas.go.id",
    role: "Direktur",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "2 Menit yang lalu",
    avatar: "AS"
  },
  {
    id: "USR-002",
    name: "Siti Fatimah",
    email: "siti.fatimah@baznas.go.id",
    role: "Kadiv",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "1 Jam yang lalu",
    avatar: "SF"
  },
  {
    id: "USR-003",
    name: "Budi Raharjo",
    email: "budi.raharjo@baznas.go.id",
    role: "Amil",
    status: "inactive",
    statusLabel: "Nonaktif",
    lastActive: "2 Hari yang lalu",
    avatar: "BR"
  },
  {
    id: "USR-004",
    name: "Diana Putri",
    email: "diana.putri@baznas.go.id",
    role: "Staff",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "15 Menit yang lalu",
    avatar: "DP"
  },
  {
    id: "USR-005",
    name: "Eko Prasetyo",
    email: "eko.prasetyo@baznas.go.id",
    role: "Staff",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "5 Menit yang lalu",
    avatar: "EP"
  },
  {
    id: "USR-006",
    name: "Linda Putri",
    email: "linda.putri@baznas.go.id",
    role: "Amil",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "30 Menit yang lalu",
    avatar: "LP"
  },
  {
    id: "USR-007",
    name: "Hendra Kurnia",
    email: "hendra.kurnia@baznas.go.id",
    role: "Kadiv",
    status: "inactive",
    statusLabel: "Nonaktif",
    lastActive: "1 Minggu yang lalu",
    avatar: "HK"
  },
  {
    id: "USR-008",
    name: "Maya Sari",
    email: "maya.sari@baznas.go.id",
    role: "Staff",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "3 Jam yang lalu",
    avatar: "MS"
  },
  {
    id: "USR-009",
    name: "Doni Irawan",
    email: "doni.irawan@baznas.go.id",
    role: "Amil",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "12 Jam yang lalu",
    avatar: "DI"
  },
  {
    id: "USR-010",
    name: "Rina Wijaya",
    email: "rina.wijaya@baznas.go.id",
    role: "Kadiv",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "4 Hari yang lalu",
    avatar: "RW"
  },
  {
    id: "USR-011",
    name: "Fajar Nugraha",
    email: "fajar.nugraha@baznas.go.id",
    role: "Staff",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "5 Menit yang lalu",
    avatar: "FN"
  },
  {
    id: "USR-012",
    name: "Gita Lestari",
    email: "gita.lestari@baznas.go.id",
    role: "Amil",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "10 Menit yang lalu",
    avatar: "GL"
  },
  {
    id: "USR-013",
    name: "Hadi Saputra",
    email: "hadi.saputra@baznas.go.id",
    role: "Staff",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "1 Jam yang lalu",
    avatar: "HS"
  },
  {
    id: "USR-014",
    name: "Indah Permata",
    email: "indah.permata@baznas.go.id",
    role: "Amil",
    status: "inactive",
    statusLabel: "Nonaktif",
    lastActive: "3 Hari yang lalu",
    avatar: "IP"
  },
  {
    id: "USR-015",
    name: "Joko Susilo",
    email: "joko.susilo@baznas.go.id",
    role: "Staff",
    status: "active",
    statusLabel: "Aktif",
    lastActive: "15 Menit yang lalu",
    avatar: "JS"
  }
];

export default function UserView() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // API State
  const [usersList, setUsersList] = useState<User[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({ fullName: '', email: '', position: 'Staff', password: '', roleName: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [canAdd, setCanAdd] = useState(false);
  const [canEdit, setCanEdit] = useState(false);
  const [canDelete, setCanDelete] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get('/user');
      const dataList = response.data?.data?.users || response.data?.data || [];

      const formatted = dataList.map((u: any) => ({
        id: u.id || u.user_id || "UID",
        name: u.full_name || u.username || "-",
        email: u.email || "-",
        role: u.position || "Staff",
        status: String(u.is_active) === '1' || u.is_active === true ? "active" : "inactive",
        statusLabel: String(u.is_active) === '1' || u.is_active === true ? "Aktif" : "Nonaktif",
        lastActive: "Baru saja",
        avatar: String(u.full_name || u.username || "U").substring(0, 2).toUpperCase()
      }));

      setUsersList(formatted);
    } catch (err: any) {

      setErrorMsg("Anda tidak memiliki akses ke data pimpinan/karyawan.");
    }
  }, []);

  useEffect(() => {
    const localUserStr = sessionStorage.getItem('user');
    if (!localUserStr) {
      setErrorMsg("Akses Ditolak.");
      return;
    }

    try {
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

      const canRead = hasPermission(roleList, 'User', 'R');
      setCanAdd(hasPermission(roleList, 'User', 'C'));
      setCanEdit(hasPermission(roleList, 'User', 'U'));
      setCanDelete(hasPermission(roleList, 'User', 'D'));

      if (canRead) {
        fetchUsers();
      } else {
        setErrorMsg("Akses Ditolak. Anda tidak memiliki izin membaca data pengguna.");
      }
    } catch (e: any) {
      setErrorMsg("Akses Ditolak. Sesi tidak valid.");
    }
  }, [fetchUsers]);

  // State Management
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleAdd = () => {
    setSelectedUser(null);
    setFormData({ fullName: '', email: '', position: '', password: '', roleName: '' });
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setFormData({ fullName: user.name, email: user.email, position: user.role, password: '', roleName: user.role });
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleDelete = (user: User) => {
    setSelectedUser(user);
    setModalError(null);
    setIsDeleteModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setModalError(null);

    try {
      if (selectedUser) {
        // Update User Profile & Role
        await api.patch(`/user/update/${selectedUser.id}`, {
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          position: formData.position,
          roleName: formData.roleName
        });
      } else {
        // Register New User
        const username = formData.email.split('@')[0] || formData.fullName.replace(/\s+/g, '').toLowerCase();
        await api.post('/user/register', {
          username,
          email: formData.email,
          password: formData.password || 'Baznas123!',
          fullName: formData.fullName,
          position: formData.position,
          division: "Umum",
          roleName: formData.roleName
        });
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      setModalError(err.response?.data?.message || err.message || "Gagal menyimpan data");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;
    setFormLoading(true);
    setModalError(null);
    try {
      await api.delete(`/user/hapus/${selectedUser.id}`);
      setIsDeleteModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      setModalError(err.response?.data?.message || err.message || "Gagal menghapus data");
    } finally {
      setFormLoading(false);
    }
  };

  // Filtering Logic
  const filteredUsers = usersList.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesStatus = statusFilter === "all" || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Pagination Logic
  const totalItems = filteredUsers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

  const roleOptions = [
    { value: "all", label: "Semua Role" },
    { value: "Direktur", label: "Direktur" },
    { value: "Kadiv", label: "Kadiv" },
    { value: "Amil", label: "Amil" },
    { value: "Staff", label: "Staff" },
  ];

  const statusOptions = [
    { value: "all", label: "Semua Status" },
    { value: "active", label: "Aktif" },
    { value: "inactive", label: "Nonaktif" },
  ];

  if (errorMsg) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="h-16 w-16 bg-red-100 flex items-center justify-center rounded-full text-red-500 mx-auto">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900">{errorMsg}</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header Section */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-4xl font-black text-zinc-900 tracking-tight">
              Manajemen <span className="text-baznas-green">Pengguna</span>
            </motion.h1>
            <p className="text-zinc-500 font-medium">
              Kelola hak akses dan informasi pengguna platform BAZNAS.
            </p>
          </div>

          {canAdd && (
            <Button
              onClick={handleAdd}
              className="gap-2 rounded-lg px-6 bg-baznas-green hover:bg-baznas-green/90 text-white font-bold h-11">
              <UserPlus className="h-5 w-5" />
              Tambah Pengguna
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          {
            label: "Total Pengguna",
            value: usersList.length.toString(),
            icon: Users, color: "text-baznas-green", bg: "bg-baznas-green-20"
          },
          {
            label: "Admin Aktif",
            value: usersList.filter(u => String(u.role).toLowerCase() === 'admin' && String(u.status) === 'active').length.toString(),
            icon: Shield, color: "text-baznas-yellow", bg: "bg-baznas-yellow-20"
          },
          {
            label: "Aktif Saat Ini",
            value: usersList.filter(u => String(u.status) === 'active').length.toString(),
            icon: CheckCircle2, color: "text-sky-600", bg: "bg-sky-50"
          },
        ].map((stat, i) => (
          <Card key={i} className="relative overflow-hidden group">
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-lg ${stat.bg} ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{stat.label}</p>
                <h3 className="text-2xl font-black text-zinc-900">{stat.value}</h3>
              </div>
            </div>
            <div className={`absolute -right-4 -bottom-4 h-20 w-20 rounded-full ${stat.bg} opacity-5 -z-10 blur-xl`} />
          </Card>
        ))}
      </div>

      {/* Main Content Area */}
      <Card className="p-0 overflow-hidden border-zinc-100 shadow-xl shadow-zinc-200/50">
        {/* Table Header / Filters */}
        <div className="p-6 border-b border-zinc-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Cari nama atau email..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-11 pr-4 py-2.5 bg-zinc-50 border-none rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 transition-all font-medium text-sm h-10"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Select
              options={roleOptions}
              value={roleFilter}
              onChange={(val) => { setRoleFilter(val); setCurrentPage(1); }}
              variant="green"
            />

            <Select
              options={statusOptions}
              value={statusFilter}
              onChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}
              variant="green"
            />
          </div>
        </div>

        {/* User Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-fixed">
            <thead>
              <tr className="bg-baznas-green-20 border-b border-zinc-100">
                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center w-[400px]">Pengguna</th>
                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center w-[180px]">Peran</th>
                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center w-[160px]">Status</th>
                <th className="px-6 py-4 text-[11px] font-black text-zinc-400 uppercase tracking-widest text-center w-[180px]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {paginatedUsers.map((user, i) => (
                <tr key={i} className="hover:bg-zinc-50/50 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-linear-to-br from-baznas-green to-emerald-600 flex items-center justify-center text-white font-black text-xs">
                        {user.avatar}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-zinc-800 tracking-tight">{user.name}</span>
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-medium">
                          <Mail className="h-3 w-3" />
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${user.role === 'Direktur' ? 'bg-purple-100 text-purple-700' :
                      user.role === 'Kadiv' ? 'bg-blue-100 text-blue-700' :
                        user.role === 'Amil' ? 'bg-amber-100 text-amber-700' :
                          'bg-zinc-100 text-zinc-700'
                      }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <Badge variant={user.status === "active" ? "success" : "warning"}>
                      {user.statusLabel}
                    </Badge>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <div className="flex items-center justify-center gap-1 transition-opacity">
                      {canEdit && (
                        <Button
                          onClick={() => handleEdit(user)}
                          variant="ghost"
                          size="sm"
                          className="h-10 w-10 p-0 rounded-lg hover:bg-zinc-100 bg-white shadow-sm border border-zinc-100 cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5 text-zinc-500" />
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          onClick={() => handleDelete(user)}
                          variant="ghost"
                          size="sm"
                          className="h-10 w-10 p-0 rounded-lg hover:bg-red-50 hover:text-red-600 bg-white shadow-sm border border-zinc-100 group/del cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-zinc-500 group-hover/del:text-red-600 shrink-0" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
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

      {/* Add/Edit User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedUser ? "Update Pengguna" : "Register Pengguna Baru"}
        blur={false}
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          {modalError && (
            <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm font-bold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              {modalError}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">Nama Lengkap</label>
            <Input
              value={formData.fullName}
              onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
              placeholder="Masukkan nama lengkap"
              className="rounded-lg border-zinc-100 bg-zinc-50/50 py-6"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">Email</label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              placeholder="Masukkan alamat email"
              className="rounded-lg border-zinc-100 bg-zinc-50/50 py-6"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">Password {selectedUser && "(Kosongkan jika tidak diubah)"}</label>
            <Input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
              placeholder="Buat password (min. 6 karakter)"
              className="rounded-lg border-zinc-100 bg-zinc-50/50 py-6"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">Jabatan</label>
            <Input
              value={formData.position}
              onChange={(e) => setFormData(prev => ({ ...prev, position: e.target.value }))}
              placeholder="Masukkan jabatan orientasi divisi"
              className="rounded-lg border-zinc-100 bg-zinc-50/50 py-6"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-1">Role Sistem</label>
            <div className="relative group">
              <select
                value={formData.roleName}
                onChange={(e) => setFormData(prev => ({ ...prev, roleName: e.target.value }))}
                className="w-full h-[52px] px-4 bg-zinc-50 border border-zinc-100 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all font-semibold text-zinc-700 appearance-none cursor-pointer shadow-sm"
              >
                <option value="" disabled>Pilih Role</option>
                <option value="direktur">Direktur</option>
                <option value="kepala_divisi">Kadiv</option>
                <option value="amil">Amil</option>
                <option value="staf_sisdur">Staff Sisdur</option>
                <option value="admin">Admin</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-hover:text-baznas-green transition-colors pointer-events-none" />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              disabled={formLoading}
              variant="outline"
              className="flex-1 rounded-lg py-6 font-bold border-baznas-green text-baznas-green hover:bg-baznas-green/5 h-12"
              onClick={() => setIsModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={formLoading}
              className="flex-1 rounded-lg py-6 font-bold bg-baznas-green hover:bg-baznas-green/90 text-white shadow-lg shadow-baznas-green/20 h-12"
            >
              {formLoading ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Pengguna"
      >
        <div className="flex flex-col items-center justify-center p-6 space-y-6 text-center">
          <div className="h-16 w-16 bg-red-100 flex items-center justify-center rounded-lg text-red-500 mb-2">
            <AlertTriangle className="h-8 w-8" />
          </div>
          {modalError && (
            <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm font-bold w-full mb-2">
              {modalError}
            </div>
          )}
          <div>
            <h3 className="text-zinc-800 font-medium text-lg mb-2">Apakah anda yakin akan menghapus pengguna ini?</h3>
            <p className="text-sm font-medium text-zinc-500">Tindakan ini tidak dapat dibatalkan.</p>
          </div>
          <div className="flex gap-3 pt-4 w-full justify-center">
            <Button
              disabled={formLoading}
              variant="outline"
              className="px-8 rounded-lg border-zinc-200 font-bold h-11"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              disabled={formLoading}
              className="px-8 rounded-lg bg-baznas-green hover:bg-baznas-green/90 text-white font-bold h-11"
              onClick={handleDeleteConfirm}
            >
              {formLoading ? "Menghapus..." : "Ya, Hapus"}
            </Button>
          </div>
        </div>
      </Modal>
    </div >
  );
}
