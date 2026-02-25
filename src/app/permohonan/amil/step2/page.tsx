"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Upload } from "lucide-react";

export default function PengajuanSOPStep2() {
  const [files, setFiles] = useState<File[]>([]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const selectedFiles = Array.from(event.target.files);
      setFiles((prevFiles) => [...prevFiles, ...selectedFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (files.length > 0) {
      console.log("Files uploaded:", files);
    } else {
      alert("Please upload at least one file before submitting.");
    }
  };

  return (
    <motion.div className="p-8 bg-gray-50 min-h-screen flex flex-col items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="w-full max-w-4xl bg-white shadow-lg rounded-lg p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold text-baznas-green">Form Pengajuan SOP - Step 2</h1>
          <p className="text-gray-600 mt-2">Lengkapi dokumen pendukung untuk pengajuan SOP baru</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="judul-dokumen" className="block text-sm font-medium text-baznas-green mb-1">
                Judul Dokumen
              </label>
              <input type="text" id="judul-dokumen" placeholder="Masukkan judul dokumen..." className="mt-1 block w-full rounded-lg border-baznas-green shadow-sm focus:border-baznas-green focus:ring-baznas-green sm:text-sm" />
            </div>

            <div>
              <label htmlFor="dokumen" className="block text-sm font-medium text-baznas-green mb-1">
                Dokumen
              </label>
              <div className="border-2 border-dashed border-baznas-green rounded-lg p-6 text-center">
                <input type="file" id="dokumen" onChange={handleFileChange} multiple className="hidden" />
                <label htmlFor="dokumen" className="cursor-pointer flex flex-col items-center justify-center text-baznas-green hover:text-baznas-green-dark">
                  <Upload className="h-10 w-10" />
                  <span>Klik untuk upload atau seret dan lepas</span>
                  <span className="text-sm text-gray-500">PDF, DOCX atau ZIP (Maks. 10MB)</span>
                </label>
              </div>
              {files.length > 0 && (
                <div className="mt-4">
                  <table className="min-w-full border border-gray-200">
                    <thead className="bg-baznas-green/5 border-b border-zinc-100">
                      <tr className="text-[11px] uppercase font-black text-zinc-500 tracking-[0.15em]">
                        <th className="border px-4 py-2 text-center">No</th>
                        <th className="border px-4 py-2 text-center">Nama File</th>
                        <th className="border px-4 py-2 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-50">
                      {files.map((file, index) => (
                        <tr key={index} className="border-t">
                          <td className="border px-4 py-2 text-center">{index + 1}</td>
                          <td className="border px-4 py-2">{file.name}</td>
                          <td className="border px-4 py-2">
                            <button type="button" onClick={() => handleRemoveFile(index)} className="text-red-500 hover:underline">
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center mt-8">
            <Link href="/permohonan/amil/step1" className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
              Sebelumnya
            </Link>
            <button type="submit" className="px-4 py-2 bg-baznas-green text-white rounded-md hover:bg-baznas-green-dark transition-transform transform hover:scale-105">
              Simpan ➤
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
