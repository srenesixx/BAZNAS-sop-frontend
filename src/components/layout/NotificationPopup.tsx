"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, ArrowRight, Info, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { Notification } from "@/hooks/useNotifications";

interface NotificationPopupProps {
    notification: Notification | null;
    onClose: () => void;
}

export default function NotificationPopup({ notification, onClose }: NotificationPopupProps) {
    const router = useRouter();

    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => {
                onClose();
            }, 8000); // Auto-close after 8 seconds
            return () => clearTimeout(timer);
        }
    }, [notification, onClose]);

    if (!notification) return null;

    const handleNavigate = () => {
        if (notification.reference_type === "pengajuan") {
            router.push(`/permohonan/${notification.reference_id}`);
        } else if (notification.reference_type === "meeting") {
            router.push(`/meeting/${notification.reference_id}`);
        } else {
            router.push("/notifikasi");
        }
        onClose();
    };

    const getIcon = () => {
        switch (notification.notification_type) {
            case 'success': return <CheckCircle2 className="h-6 w-6 text-emerald-500" />;
            case 'warning': return <AlertTriangle className="h-6 w-6 text-amber-500" />;
            case 'error': return <XCircle className="h-6 w-6 text-rose-500" />;
            default: return <Info className="h-6 w-6 text-sky-500" />;
        }
    };

    const getBgColor = () => {
        switch (notification.notification_type) {
            case 'success': return "bg-emerald-50/90 border-emerald-100";
            case 'warning': return "bg-amber-50/90 border-amber-100";
            case 'error': return "bg-rose-50/90 border-rose-100";
            default: return "bg-sky-50/90 border-sky-100";
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 50, x: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                className={`fixed bottom-8 right-8 z-[9999] w-full max-w-sm rounded-3xl border shadow-2xl backdrop-blur-xl ${getBgColor()} overflow-hidden`}
            >
                <div className="p-5 flex gap-4">
                    <div className="shrink-0 mt-1">
                        <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                            {getIcon()}
                        </div>
                    </div>
                    
                    <div className="flex-1 space-y-1 pr-6">
                        <h4 className="text-sm font-black text-zinc-900 tracking-tight leading-tight">
                            {notification.title}
                        </h4>
                        <p className="text-xs text-zinc-600 font-medium leading-relaxed">
                            {notification.message}
                        </p>
                        
                        <button 
                            onClick={handleNavigate}
                            className="flex items-center gap-1.5 text-xs font-bold text-baznas-green hover:underline pt-1 group"
                        >
                            Lihat Detail 
                            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                        </button>
                    </div>

                    <button 
                        onClick={onClose}
                        className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 transition-colors p-1"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                
                {/* Progress bar for auto-close */}
                <motion.div 
                    initial={{ width: "100%" }}
                    animate={{ width: "0%" }}
                    transition={{ duration: 8, ease: "linear" }}
                    className="h-1 bg-zinc-200/50 absolute bottom-0 left-0"
                />
            </motion.div>
        </AnimatePresence>
    );
}
