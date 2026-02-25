"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PlusCircle } from "lucide-react";

export default function UpdateSOP() {
  const [documents, setDocuments] = useState([{ id: 23, title: "Prosedur pengembangan aplikasi" }]);

  const [history, setHistory] = useState([{ id: 23, status: "Diproses", approvedBy: "Kadiv", date: "24 Okt 2023" }]);

  const handleAddDocument = () => {
    // Logic to add a new document
  };

  const handleRemoveDocument = (id: number) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  return (
    <motion.div className="p-8 bg-gray-50 min-h-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-lg p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-baznas-green">Update Pengajuan SOP</h1>
          <p className="text-gray-600 mt-2">Perbarui data detail permohonan Standard Operating Procedure</p>
        </div>

        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="id"
                className="block text-sm font-medium text-baznas-green mb-1 w-full"
              >
                ID
              </label>
              <input type="text" id="id" value="234" readOnly className="mt-1 block w-full rounded-lg border-gray-300 shadow-md text-sm bg-gray-100 focus:outline-[rgba(0,0,0,0.1)]" />
            </div>

            <div>
              <label
                htmlFor="judul"
                className="block text-sm font-medium text-baznas-green mb-1 w-full"
              >
                Judul
              </label>
              <input
                type="text"
                id="judul"
                value="Prosedur pengembangan aplikasi"
                readOnly
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm focus:outline-[rgba(0,0,0,0.1)]"
              />
            </div>

            <div>
              <label
                htmlFor="tujuan"
                className="block text-sm font-medium text-baznas-green mb-1 w-full"
              >
                Tujuan
              </label>
              <textarea id="tujuan" placeholder="Masukkan tujuan SOP..." className="mt-1 block w-full rounded-lg border-gray-300 shadow-md focus:border-baznas-green focus:ring-baznas-green sm:text-sm focus:outline-[rgba(0,0,0,0.1)]" />
            </div>

            <div>
              <label
                htmlFor="deskripsi"
                className="block text-sm font-medium text-baznas-green mb-1 w-full"
              >
                Deskripsi
              </label>
              <textarea
                id="deskripsi"
                placeholder="Masukkan deskripsi detail..."
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-md focus:border-baznas-green focus:ring-baznas-green sm:text-sm focus:outline-[rgba(0,0,0,0.1)]"
              />
            </div>

            <div>
              <label
                htmlFor="jenis"
                className="block text-sm font-medium text-baznas-green mb-1 w-full"
              >
                Jenis
              </label>
              <select id="jenis" className="mt-1 block w-full rounded-lg border-gray-300 shadow-md focus:border-baznas-green focus:ring-baznas-green sm:text-sm focus:outline-[rgba(0,0,0,0.1)]">
                <option>Standard Operational Procedure</option>
                <option>Jenis Lain</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="status"
                className="block text-sm font-medium text-baznas-green mb-1 w-full"
              >
                Status
              </label>
              <select id="status" className="mt-1 block w-full rounded-lg border-gray-300 shadow-md focus:border-baznas-green focus:ring-baznas-green sm:text-sm focus:outline-[rgba(0,0,0,0.1)]">
                <option>Baru</option>
                <option>Diproses</option>
                <option>Selesai</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="kedeputian"
                className="block text-sm font-medium text-baznas-green mb-1 w-full"
              >
                Kedeputian
              </label>
              <input
                type="text"
                id="kedeputian"
                value="Direktorat Inovasi"
                readOnly
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm focus:outline-[rgba(0,0,0,0.1)]"
              />
            </div>

            <div>
              <label
                htmlFor="direktorat"
                className="block text-sm font-medium text-baznas-green mb-1 w-full"
              >
                Direktorat
              </label>
              <input
                type="text"
                id="direktorat"
                value="Inovasi dan Teknologi"
                readOnly
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm focus:outline-[rgba(0,0,0,0.1)]"
              />
            </div>

            <div>
              <label
                htmlFor="divisi"
                className="block text-sm font-medium text-baznas-green mb-1 w-full"
              >
                Divisi
              </label>
              <input
                type="text"
                id="divisi"
                value="Teknologi Informasi"
                readOnly
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm focus:outline-[rgba(0,0,0,0.1)]"
              />
            </div>

            <div>
              <label
                htmlFor="pengaju"
                className="block text-sm font-medium text-baznas-green mb-1 w-full"
              >
                Pengaju
              </label>
              <input type="text" id="pengaju" value="John Doe" readOnly className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm focus:outline-[rgba(0,0,0,0.1)]" />
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-lg font-bold text-baznas-green mb-4">Dokumen</h3>
            <table className="min-w-full border border-gray-200">
              <thead className="bg-baznas-green/5 border-b border-zinc-100">
                <tr className="text-[11px] uppercase font-black text-zinc-500 tracking-[0.15em]">
                  <th className="border px-4 py-2 text-center">No</th>
                  <th className="border px-4 py-2 text-center">ID</th>
                  <th className="border px-4 py-2 text-center">Judul</th>
                  <th className="border px-4 py-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {documents.map((doc, index) => (
                  <tr key={doc.id} className="hover:bg-zinc-50/30 transition-colors">
                    <td className="border px-4 py-2 text-center">{index + 1}</td>
                    <td className="border px-4 py-2 text-center">{doc.id}</td>
                    <td className="border px-4 py-2 text-center">{doc.title}</td>
                    <td className="border px-4 py-2 text-center">
                      <button onClick={() => handleRemoveDocument(doc.id)} className="text-red-500 hover:underline">
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={handleAddDocument} className="mt-4 text-baznas-green font-bold text-sm hover:underline">
              + Tambah Dokumen
            </button>
          </div>

          <div className="mt-8">
            <h3 className="text-lg font-bold text-baznas-green mb-4">Riwayat</h3>
            <table className="min-w-full border border-gray-200">
              <thead className="bg-baznas-green/5 border-b border-zinc-100">
                <tr className="text-[11px] uppercase font-black text-zinc-500 tracking-[0.15em]">
                  <th className="border px-4 py-2 text-center">No</th>
                  <th className="border px-4 py-2 text-center">ID</th>
                  <th className="border px-4 py-2 text-center">Status</th>
                  <th className="border px-4 py-2 text-center">Approval Oleh</th>
                  <th className="border px-4 py-2 text-center">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {history.map((item, index) => (
                  <tr key={item.id} className="hover:bg-zinc-50/30 transition-colors">
                    <td className="border px-4 py-2 text-center">{index + 1}</td>
                    <td className="border px-4 py-2 text-center">{item.id}</td>
                    <td className="border px-4 py-2 text-center">
                      <span className="text-sm font-bold text-baznas-green">{item.status}</span>
                    </td>
                    <td className="border px-4 py-2 text-center">{item.approvedBy}</td>
                    <td className="border px-4 py-2 text-center">{item.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-8">
            <Link href="/permohonan/amil" className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
              ← Kembali
            </Link>
            <Link href="/permohonan/amil" className="px-4 py-2 bg-baznas-green text-white rounded-md hover:bg-baznas-green-dark transition-transform transform hover:scale-105 text-center">
              Update
            </Link>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
