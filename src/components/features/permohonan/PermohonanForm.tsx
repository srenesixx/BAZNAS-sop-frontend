"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronDown,
  Info,
  Send,
  Upload,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { hasPermission } from "@/types";

const ORG_STRUCTURE = {
  "Deputi I (Bidang Pengumpulan)": {
    "Direktorat Penguatan Pengumpulan Nasional": [
      "Divisi Penguatan Pengumpulan BAZNAS Provinsi dan BAZNAS Kab/Kota",
      "Divisi Penguatan Pengumpulan LAZ (Lembaga Amil Zakat)",
      "Divisi Administrasi Pengumpulan Nasional",
    ],
    "Direktorat Pengumpulan BAZNAS": [
      "Divisi Pengumpulan UPZ (Unit Pengumpul Zakat)",
      "Divisi Pengumpulan Retail",
      "Divisi Pengumpulan Badan",
      "Divisi Pengumpulan Digital",
      "Divisi Pengumpulan CSR",
    ],
    "Divisi Langsung di Bawah Deputi": [
      "Divisi Layanan Pengumpulan Zakat Nasional",
      "Divisi Promosi",
    ],
  },
  "Deputi II (Bidang Pendistribusian dan Pendayagunaan)": {
    "Direktorat Penguatan Pendistribusian dan Pendayagunaan Nasional": [
      "Divisi Penguatan Pendistribusian dan Pendayagunaan BAZNAS Provinsi dan Kab/Kota",
      "Divisi Penguatan Pendistribusian dan Pendayagunaan LAZ",
      "Divisi Administrasi Pendistribusian dan Pendayagunaan Nasional",
    ],
    "Direktorat Pendistribusian": [
      "Divisi Program Kemanusiaan",
      "Divisi Program Kesehatan",
      "Divisi Program Pendidikan dan Dakwah",
    ],
    "Direktorat Pendayagunaan dan Layanan UPZ dan CSR": [
      "Divisi Program Ekonomi Pedesaan",
      "Divisi Program Ekonomi Perkotaan",
      "Divisi Penyaluran UPZ dan CSR",
      "Divisi Optimasi dan Pemasaran Produk Mustahik",
    ],
  },
  "Deputi III (Bidang Perencanaan, Pengembangan, dan Teknologi Informasi)": {
    "Direktorat Perencanaan ZIS-DSKL Nasional": [
      "Divisi RKAT (Rencana Kerja dan Anggaran Tahunan)",
      "Divisi Sistem dan Prosedur",
    ],
    "Direktorat Kajian dan Pengembangan ZIS-DSKL": [
      "Divisi Kajian dan Pengembangan",
      "Divisi Inovasi dan Program Kreatif",
    ],
    "Direktorat Inovasi dan Teknologi Informasi": [
      "Direktorat Inovasi dan Teknologi Informasi",
    ],
    "Direktorat Keamanan Informasi, Data, dan Layanan Digital": [
      "Direktorat Keamanan Informasi, Data, dan Layanan Digital",
    ],
  },
  "Deputi IV (Bidang Pengendalian dan Pengawasan)": {
    "Direktorat Pengendalian dan Evaluasi": [
      "Divisi Pengendalian dan Evaluasi",
    ],
    "Direktorat Audit, Kepatuhan, dan Manajemen Risiko": [
      "Divisi Audit",
      "Divisi Kepatuhan dan Manajemen Risiko",
    ],
  },
};

export default function PermohonanForm() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    purpose: "",
    description: "",
    type: "Baru",
    kedeputian: "",
    direktorat: "",
    division: "",
    status: "Online",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasAccess, setHasAccess] = useState(true);

  React.useEffect(() => {
    const localUserStr = sessionStorage.getItem("user");
    if (!localUserStr) {
      setHasAccess(false);
      return;
    }
    const localUser = JSON.parse(localUserStr);
    const roles = localUser.role || localUser.roles || localUser.position || [];
    const roleList = Array.isArray(roles)
      ? roles.map((r) => String(r).toLowerCase())
      : [String(roles).toLowerCase()];
    if (!hasPermission(roleList, "Permohonan", "C")) {
      setHasAccess(false);
    }
  }, []);

  const handleKedeputianChange = (val: string) => {
    setFormData({ ...formData, kedeputian: val, direktorat: "", division: "" });
  };

  const handleDirektoratChange = (val: string) => {
    setFormData({ ...formData, direktorat: val, division: "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!selectedFile) {
        throw new Error(
          "Mohon unggah file draf SOP (PDF/DOC) terlebih dahulu.",
        );
      }

      const localUserStr = sessionStorage.getItem("user");
      const localUser = localUserStr ? JSON.parse(localUserStr) : null;

      // --- STEP 1: UPLOAD FILE DULU KANG! ---
      const uploadData = new FormData();
      uploadData.append("file", selectedFile);

      const uploadRes = await api.post("/upload", uploadData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const fileUrlDariServer = uploadRes.data.data.url;

      // --- STEP 2: SUBMIT DATA TEXT DIGABUNG SAMA URL FILE ---
      const payload = {
        title: formData.title,
        description: formData.purpose + "\n\n" + formData.description,
        division:
          formData.division ||
          formData.direktorat ||
          formData.kedeputian ||
          "Umum",
        type: formData.type,
        submitterId: localUser?.id || localUser?.user_id || 1,
        documentUrl: fileUrlDariServer,
      };

      await api.post("/pengajuan/submit", payload);
      alert("Pengajuan SOP & File Berhasil Diunggah!");
      router.push("/permohonan");
    } catch (error: any) {
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        err.response?.data?.message || err.message || "Gagal mengajukan SOP",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!hasAccess) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center">
        <h2 className="text-2xl font-bold text-red-600">Akses Ditolak</h2>
        <p className="text-zinc-500 mt-2">
          Anda tidak memiliki izin membuat dokumen SOP.
        </p>
        <Link href="/permohonan">
          <Button variant="outline" className="mt-4">
            Kembali
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 tracking-tight">
            Formulir <span className="text-baznas-green">Pengajuan SOP</span>
          </h1>
          <p className="text-zinc-500 font-medium">
            Lengkapi detail di bawah untuk mengajukan dokumen SOP baru.
          </p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="p-8 shadow-xl shadow-zinc-200/50 border-zinc-100">
          <form className="space-y-8" onSubmit={handleSubmit}>
            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-3">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <p className="font-bold text-sm">{error}</p>
              </div>
            )}

            {/* Judul Section */}
            <div className="space-y-2">
              <label className="text-sm font-black text-zinc-800 uppercase tracking-widest pl-1">
                Judul
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Masukkan judul SOP..."
                className="w-full px-5 py-4 bg-zinc-50/50 border border-zinc-300 rounded-lg outline-none focus:ring-4 focus:ring-baznas-green/5 focus:border-baznas-green transition-all font-medium placeholder:text-zinc-400"
                style={{ height: "52px" }}
              />
            </div>

            {/* Tujuan & Deskripsi Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-800 uppercase tracking-widest pl-1">
                  Tujuan
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.purpose}
                  onChange={(e) =>
                    setFormData({ ...formData, purpose: e.target.value })
                  }
                  placeholder="Masukkan tujuan pengajuan SOP..."
                  className="w-full px-5 py-4 bg-zinc-50/50 border border-zinc-300 rounded-lg outline-none focus:ring-4 focus:ring-baznas-green/5 focus:border-baznas-green transition-all font-medium placeholder:text-zinc-400 resize-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-800 uppercase tracking-widest pl-1">
                  Deskripsi
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Masukkan deskripsi detail SOP..."
                  className="w-full px-5 py-4 bg-zinc-50/50 border border-zinc-300 rounded-lg outline-none focus:ring-4 focus:ring-baznas-green/5 focus:border-baznas-green transition-all font-medium placeholder:text-zinc-400 resize-none"
                />
              </div>
            </div>

            {/* Area Upload File */}
            <div className="space-y-2">
              <label className="text-sm font-black text-zinc-800 uppercase tracking-widest pl-1">
                Draft SOP (PDF/DOC)
              </label>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-zinc-300 border-dashed rounded-xl cursor-pointer bg-zinc-50 hover:bg-zinc-200 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-3 text-zinc-400" />
                    <p className="mb-2 text-sm text-zinc-500 font-bold">
                      <span className="text-baznas-green">
                        Klik untuk unggah
                      </span>{" "}
                      atau seret file ke sini
                    </p>
                    <p className="text-xs text-zinc-400 font-medium">
                      Batas maksimal file: 5MB
                    </p>

                    {/* Tunjukin nama file kalau udah kepilih */}
                    {selectedFile && (
                      <p className="mt-3 text-sm text-baznas-green font-bold bg-baznas-green/10 px-3 py-1 rounded-full">
                        {selectedFile.name}
                      </p>
                    )}
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setSelectedFile(e.target.files[0]);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Cascading Dropdowns */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-black text-zinc-800 uppercase tracking-widest pl-1">
                    Jenis
                  </label>
                  <div className="relative group">
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                      className="w-full h-[52px] px-4 bg-zinc-50/50 border border-zinc-300 rounded-lg outline-none focus:ring-2 focus:ring-baznas-green/20 focus:border-baznas-green transition-all font-semibold text-zinc-700 appearance-none cursor-pointer"
                    >
                      <option value="Baru">Baru</option>
                      <option value="Revisi">Revisi</option>
                      <option value="Penghapusan">Penghapusan</option>
                    </select>
                    <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 group-hover:text-baznas-green transition-colors pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* SELECT 1: KEDEPUTIAN */}
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-400">
                    Kedeputian
                  </label>
                  <div className="relative group">
                    <select
                      value={formData.kedeputian}
                      onChange={(e) => handleKedeputianChange(e.target.value)}
                      className="w-full h-12 px-4 bg-zinc-50 border border-zinc-100 rounded-xl outline-none focus:border-baznas-green transition-all font-bold appearance-none cursor-pointer"
                    >
                      <option value="">Pilih Kedeputian</option>
                      {Object.keys(ORG_STRUCTURE).map((dep) => (
                        <option key={dep} value={dep}>
                          {dep}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-hover:text-baznas-green transition-colors pointer-events-none" />
                  </div>
                </div>

                {/* SELECT 2: DIREKTORAT (Muncul jika Kedeputian dipilih) */}
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-400">
                    Direktorat / Biro
                  </label>
                  <div className="relative group">
                    <select
                      disabled={!formData.kedeputian}
                      value={formData.direktorat}
                      onChange={(e) => handleDirektoratChange(e.target.value)}
                      className="w-full h-12 px-4 bg-zinc-50 border border-zinc-100 rounded-xl outline-none focus:border-baznas-green transition-all font-bold disabled:opacity-50 appearance-none cursor-pointer"
                    >
                      <option value="">Pilih Direktorat</option>
                      {formData.kedeputian &&
                        Object.keys(
                          ORG_STRUCTURE[
                            formData.kedeputian as keyof typeof ORG_STRUCTURE
                          ],
                        ).map((dir) => (
                          <option key={dir} value={dir}>
                            {dir}
                          </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-hover:text-baznas-green transition-colors pointer-events-none" />
                  </div>
                </div>

                {/* SELECT 3: DIVISI (Muncul jika Direktorat dipilih) */}
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-400">
                    Divisi / Bagian
                  </label>
                  <div className="relative group">
                    <select
                      disabled={!formData.direktorat}
                      value={formData.division}
                      onChange={(e) =>
                        setFormData({ ...formData, division: e.target.value })
                      }
                      className="w-full h-12 px-4 bg-zinc-50 border border-zinc-100 rounded-xl outline-none focus:border-baznas-green transition-all font-bold disabled:opacity-50 appearance-none cursor-pointer"
                    >
                      <option value="">Pilih Divisi</option>
                      {formData.kedeputian &&
                        formData.direktorat &&
                        (
                          ORG_STRUCTURE[
                            formData.kedeputian as keyof typeof ORG_STRUCTURE
                          ] as any
                        )[formData.direktorat].map((div: string) => (
                          <option key={div} value={div}>
                            {div}
                          </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-hover:text-baznas-green transition-colors pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-100">
              <Link href="/permohonan" className="w-full sm:w-auto">
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  className="w-fit gap-2 text-zinc-500 hover:text-zinc-800 font-semibold px-4 h-11 hover:bg-zinc-100/50 rounded-lg"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Kembali
                </Button>
              </Link>
              <Button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto gap-3 rounded-lg px-10 bg-baznas-green hover:bg-baznas-green/90 shadow-lg shadow-baznas-green/20 font-black text-[15px] text-white h-11 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? "Menyimpan..." : "Ajukan Dokumen"}
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>

      {/* Help Card */}
      <Card className="bg-baznas-green/5 border-baznas-green/10 flex items-start gap-4 p-6 rounded-lg">
        <div className="p-2 bg-baznas-green/10 rounded-lg">
          <Info className="h-5 w-5 text-baznas-green" />
        </div>
        <div className="space-y-1">
          <h4 className="font-black text-zinc-900 leading-tight">
            Panduan Pengisian
          </h4>
          <p className="text-sm text-zinc-500 font-medium leading-relaxed">
            Pastikan semua informasi yang diisi sudah sesuai dengan draf SOP
            yang akan diajukan. Direktorat dan Divisi akan menentukan alur
            persetujuan dokumen Anda.
          </p>
        </div>
      </Card>
    </div>
  );
}
