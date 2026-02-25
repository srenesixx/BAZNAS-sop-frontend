"use client";

import React from "react";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";

export default function PengajuanSOPStep1() {
  const [status, setStatus] = useState("online");

  return (
    <motion.div className="p-8 bg-baznas-green-10 min-h-screen flex flex-col items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="w-full max-w-4xl bg-white shadow-lg rounded-lg p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold text-baznas-green">Form Pengajuan SOP - Step 1</h1>
          <p className="text-gray-600 mt-2">Lengkapi data informasi dasar untuk pengajuan SOP baru</p>
        </div>

        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label htmlFor="judul" className="block text-sm font-medium text-baznas-green">
                Judul
              </label>
              <input type="text" id="judul" placeholder="Masukkan judul SOP..." className="mt-1 block w-full rounded-lg border-baznas-green shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm" />
            </div>

            <div>
              <label htmlFor="deskripsi" className="block text-sm font-medium text-baznas-green">
                Deskripsi
              </label>
              <input type="text" id="deskripsi" placeholder="Masukkan deskripsi detail SOP..." className="mt-1 block w-full rounded-lg border-baznas-green shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm" />
            </div>

            <div>
              <label htmlFor="tujuan" className="block text-sm font-medium text-baznas-green">
                Tujuan
              </label>
              <textarea id="tujuan" placeholder="Masukkan tujuan pengajuan SOP..." className="mt-1 block w-full rounded-lg border-baznas-green shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm" />
            </div>

            <div>
              <label htmlFor="jenis" className="block text-sm font-medium text-baznas-green">
                Jenis
              </label>
              <select id="jenis" className="mt-1 block w-full rounded-lg border-baznas-green shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm">
                <option>Pilih Jenis SOP</option>
                <option>Jenis 1</option>
                <option>Jenis 2</option>
              </select>
            </div>

            <div>
              <label htmlFor="direktorat" className="block text-sm font-medium text-baznas-green">
                Direktorat
              </label>
              <select id="direktorat" className="mt-1 block w-full rounded-lg border-baznas-green shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm">
                <option>Pilih Direktorat</option>
                <option>Direktorat 1</option>
                <option>Direktorat 2</option>
              </select>
            </div>

            <div>
              <label htmlFor="kedeputian" className="block text-sm font-medium text-baznas-green">
                Kedeputian
              </label>
              <select id="kedeputian" className="mt-1 block w-full rounded-lg border-baznas-green shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm">
                <option>Pilih Kedeputian</option>
                <option>Kedeputian 1</option>
                <option>Kedeputian 2</option>
              </select>
            </div>

            <div>
              <label htmlFor="divisi" className="block text-sm font-medium text-baznas-green">
                Divisi
              </label>
              <select id="divisi" className="mt-1 block w-full rounded-lg border-baznas-green shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm">
                <option>Pilih Divisi</option>
                <option>Divisi 1</option>
                <option>Divisi 2</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <span className="block text-sm font-medium text-baznas-green mb-2">Status</span>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input type="radio" name="status" value="online" checked={status === "online"} onChange={() => setStatus("online")} className="h-4 w-4 text-baznas-green border-gray-300 focus:ring-baznas-green" />
                <span className="text-sm">Online</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="status" value="offline" checked={status === "offline"} onChange={() => setStatus("offline")} className="h-4 w-4 text-baznas-green border-gray-300 focus:ring-baznas-green" />
                <span className="text-sm">Offline</span>
              </label>
            </div>
          </div>

          <div className="flex justify-between items-center mt-8">
            <Link href="/permohonan/amil" className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
              Kembali
            </Link>
            <Link href="/permohonan/amil/step2" className="px-4 py-2 bg-baznas-green text-white rounded-md hover:bg-baznas-green-dark transition-transform transform hover:scale-105">
              Unggah dokumen ➤
            </Link>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
