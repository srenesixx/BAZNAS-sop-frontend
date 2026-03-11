"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { AlertTriangle } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import NotificationPopup from "@/components/layout/NotificationPopup";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState<'checking' | 'authenticated' | 'forbidden'>('checking');
  const router = useRouter();

  const { latestNotification, clearLatest } = useNotifications();

  useEffect(() => {
    const checkAuth = async () => {
      // Defer state update to a microtask to avoid synchronous cascading renders warning
      await Promise.resolve();
      
      const token = sessionStorage.getItem("token");
      const user = sessionStorage.getItem("user");

      if (!token || !user) {
        setAuthStatus('forbidden');
      } else {
        setAuthStatus('authenticated');
      }
    };
    
    checkAuth();
  }, []);

  if (authStatus === 'checking') {
    return null; // Mencegah flashing UI saat verifikasi awal
  }

  if (authStatus === 'forbidden') {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-6 text-center font-premium">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center"
        >
          <div className="h-24 w-24 bg-red-100 flex items-center justify-center rounded-3xl text-red-500 mb-6 shadow-xl shadow-red-100/50">
            <AlertTriangle className="h-12 w-12" />
          </div>
          <h1 className="text-4xl font-black text-zinc-900 mb-3 tracking-tight">403 - Akses Ditolak</h1>
          <p className="text-zinc-500 font-medium mb-8 max-w-md mx-auto leading-relaxed">
            Maaf, Anda harus melakukan login terlebih dahulu untuk mengakses halaman dashboard manajemen BAZNAS.
          </p>
          <Button
            onClick={() => router.replace('/login')}
            className="bg-baznas-green hover:bg-baznas-green/90 text-white font-bold px-8 py-6 rounded-2xl shadow-lg shadow-baznas-green/20"
          >
            Kembali ke Halaman Login
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Sidebar Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-100 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Desktop */}
      <div className="hidden md:block fixed left-0 top-0 h-screen z-50">
        <Sidebar />
      </div>

      {/* Sidebar Mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 h-screen z-101 md:hidden"
          >

            <Sidebar />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="md:pl-72 flex flex-col min-h-screen">
        <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      <NotificationPopup 
        notification={latestNotification} 
        onClose={clearLatest} 
      />
    </div>
  );
}
