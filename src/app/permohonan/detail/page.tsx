"use client";

import React from "react";
import Link from "next/link";

export default function DetailSOP() {
  const sopDetails = {
    id: 234,
    judul: "Prosedur pengembangan aplikasi",
    tujuan: "Untuk memastikan setiap pengembangan aplikasi di lingkungan BAZNAS mengikuti standar keamanan dan kualitas yang telah ditetapkan.",
    deskripsi:
      "SOP ini mencakup tahapan analisis kebutuhan, perancangan, pengembangan kode, pengujian (UAT), hingga deployment dan pemeliharaan aplikasi pasca-rilis.",
    jenis: "Standar Operational Procedure",
    kedeputian: "Kedeputian II",
    direktorat: "Teknologi Informasi",
    divisi: "Pengembangan Aplikasi",
    pengaju: "Budi Santoso",
    status: "Baru",
    dokumen: [
      { id: 23, judul: "Prosedur pengembangan aplikasi" },
    ],
    riwayat: [
      { id: 23, status: "Diproses", approvedBy: "Kadiv", date: "24 Okt 2023" },
    ],
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-lg p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-baznas-green">Detail Pengajuan SOP</h1>
          <p className="text-gray-600 mt-2">Lihat rincian data permohonan Standard Operating Procedure</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm font-medium text-baznas-green">ID</p>
            <p className="text-gray-800">{sopDetails.id}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-baznas-green">Judul</p>
            <p className="text-gray-800">{sopDetails.judul}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-baznas-green">Tujuan</p>
            <p className="text-gray-800 whitespace-pre-line">{sopDetails.tujuan}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-baznas-green">Deskripsi</p>
            <p className="text-gray-800 whitespace-pre-line">{sopDetails.deskripsi}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-baznas-green">Jenis</p>
            <p className="text-gray-800">{sopDetails.jenis}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-baznas-green">Kedeputian</p>
            <p className="text-gray-800">{sopDetails.kedeputian}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-baznas-green">Direktorat</p>
            <p className="text-gray-800">{sopDetails.direktorat}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-baznas-green">Divisi</p>
            <p className="text-gray-800">{sopDetails.divisi}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-baznas-green">Pengaju</p>
            <p className="text-gray-800">{sopDetails.pengaju}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-baznas-green">Status</p>
            <p className="text-gray-800">{sopDetails.status}</p>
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
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {sopDetails.dokumen.map((doc, index) => (
                <tr key={doc.id} className="hover:bg-zinc-50/30 transition-colors">
                  <td className="border px-4 py-2 text-center">{index + 1}</td>
                  <td className="border px-4 py-2 text-center">{doc.id}</td>
                  <td className="border px-4 py-2 text-center">{doc.judul}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
              {sopDetails.riwayat.map((item, index) => (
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
          <div className="flex space-x-4">
            <Link href="/permohonan/amil" className="px-4 py-2 bg-baznas-green text-white rounded-md hover:bg-baznas-green-dark transition-transform transform hover:scale-105 text-center">
              Update
            </Link>
            <button className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-transform transform hover:scale-105">
              PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
