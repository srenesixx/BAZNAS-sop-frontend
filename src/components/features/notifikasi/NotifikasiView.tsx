"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Loader2, Bell, CheckCircle2 } from "lucide-react";

interface Notification {
    id: number;
    title: string;
    message: string;
    is_read: string;
    created_at?: string;
}

import { useNotifications } from "@/hooks/useNotifications";

export default function NotifikasiView() {
    const { notifications: notifs, markAsRead, refresh } = useNotifications();
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await refresh();
        setIsRefreshing(false);
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Bell className="h-8 w-8 text-baznas-green" />
                    <div>
                        <h1 className="text-3xl font-extrabold text-zinc-900 tracking-tight">Notifikasi</h1>
                        <p className="text-zinc-500">Pemberitahuan terbaru mengenai sistem dan permohonan.</p>
                    </div>
                </div>
                <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleRefresh} 
                    disabled={isRefreshing}
                    className="rounded-xl font-bold gap-2"
                >
                    <Loader2 className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {isRefreshing ? (
                <div className="flex justify-center py-10">
                    <Loader2 className="h-8 w-8 text-baznas-green animate-spin" />
                </div>
            ) : notifs.length === 0 ? (
                <Card className="p-10 text-center flex flex-col items-center justify-center space-y-3">
                    <CheckCircle2 className="h-12 w-12 text-zinc-300" />
                    <p className="text-zinc-500 font-medium">Belum ada notifikasi baru.</p>
                </Card>
            ) : (
                <div className="space-y-4">
                    {notifs.map((n) => (
                        <Card
                            key={n.id}
                            className={`p-5 transition-all flex flex-col sm:flex-row gap-4 sm:items-center justify-between shadow-sm border ${n.is_read === '0' ? 'bg-baznas-green/5 outline outline-1 outline-baznas-green/20' : 'bg-white border-zinc-100'}`}
                        >
                            <div className="space-y-1">
                                <h4 className={`font-bold ${n.is_read === '0' ? 'text-zinc-900' : 'text-zinc-700'}`}>
                                    {n.title}
                                </h4>
                                <p className="text-sm text-zinc-500">{n.message}</p>
                                <span className="text-xs text-zinc-400 font-medium tracking-wide">
                                    {new Date(n.created_at || new Date()).toLocaleString('id-ID')}
                                </span>
                            </div>

                            {n.is_read === '0' && (
                                <Button
                                    onClick={() => markAsRead(n.id)}
                                    size="sm"
                                    className="shrink-0 bg-white text-baznas-green hover:bg-baznas-green/10 border border-baznas-green/20 font-semibold h-9 rounded-lg"
                                >
                                    Tandai Dibaca
                                </Button>
                            )}
                        </Card>
                    ))}
                </div>
            )}
        </motion.div>
    );
}
